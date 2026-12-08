#!/usr/bin/env bash
# End-to-end scenario through the gateway: JWT, booking (WebFlux -> doctor-service),
# RabbitMQ notifications, cancellation releasing the slot, doctor registration event.
G=${GATEWAY:-http://localhost:8888}/api
ok() { echo "  [OK] $*"; }
ko() { echo "  [FAIL] $*"; FAILED=1; }
json() { python -c "import sys,json; d=json.load(sys.stdin); print($1)" 2>/dev/null || node -e "let s='';process.stdin.on('data',c=>s+=c).on('end',()=>{const d=JSON.parse(s);console.log($1)})"; }

echo "1. Public catalogue (no token)"
for i in $(seq 1 20); do code=$(curl -s -o /tmp/docs.json -w '%{http_code}' $G/doctors); [ "$code" = 200 ] && break; sleep 3; done
[ "$code" = 200 ] && ok "GET /doctors -> 200 ($(grep -o '"id"' /tmp/docs.json | wc -l) doctors)" || ko "GET /doctors -> $code"

echo "2. Protected endpoint without token"
code=$(curl -s -o /dev/null -w '%{http_code}' $G/appointments/me)
[ "$code" = 401 ] && ok "GET /appointments/me -> 401" || ko "expected 401, got $code"

echo "3. Login patient"
PT=$(curl -s -X POST $G/auth/login -H 'Content-Type: application/json' -d '{"email":"patient@medibook.com","password":"password123"}' | json "d['token']")
[ -n "$PT" ] && ok "JWT received" || ko "no token"

echo "4. Pick an available slot of doctor 1"
SLOT=$(curl -s "$G/doctors/1/slots" | json "d[0]['id']")
[ -n "$SLOT" ] && ok "slot $SLOT" || ko "no slot"

echo "5. Book it (appointment-service WebFlux -> doctor-service WebClient)"
RES=$(curl -s -w '\n%{http_code}' -X POST $G/appointments -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d "{\"slotId\":$SLOT,\"reason\":\"Controle annuel\"}")
code=$(echo "$RES" | tail -1); APPT=$(echo "$RES" | head -1 | json "d['id']")
[ "$code" = 201 ] && ok "booked appointment #$APPT" || ko "booking -> $code $(echo "$RES" | head -1)"

echo "6. Book the same slot again"
RES=$(curl -s -w '\n%{http_code}' -X POST $G/appointments -H "Authorization: Bearer $PT" -H 'Content-Type: application/json' -d "{\"slotId\":$SLOT}")
[ "$(echo "$RES" | tail -1)" = 409 ] && ok "409: $(echo "$RES" | head -1)" || ko "expected 409: $RES"

echo "7. Notifications (RabbitMQ -> notification-service)"
sleep 3
N=$(curl -s $G/notifications/me -H "Authorization: Bearer $PT")
echo "$N" | grep -q "Rendez-vous confirm" && ok "patient notified" || ko "patient notification missing: $N"
DT=$(curl -s -X POST $G/auth/login -H 'Content-Type: application/json' -d '{"email":"amira.mansour@medibook.com","password":"password123"}' | json "d['token']")
curl -s $G/notifications/me -H "Authorization: Bearer $DT" | grep -q "Nouveau rendez-vous" && ok "doctor notified" || ko "doctor notification missing"
curl -s $G/appointments/me -H "Authorization: Bearer $DT" | grep -q "\"id\":$APPT" && ok "doctor sees the appointment" || ko "doctor does not see appointment"

echo "8. Role check: doctor cannot book"
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST $G/appointments -H "Authorization: Bearer $DT" -H 'Content-Type: application/json' -d "{\"slotId\":$SLOT}")
[ "$code" = 403 ] && ok "doctor booking -> 403" || ko "expected 403, got $code"

echo "9. Cancel -> slot released asynchronously by doctor-service"
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH $G/appointments/$APPT/cancel -H "Authorization: Bearer $PT")
[ "$code" = 200 ] && ok "cancelled" || ko "cancel -> $code"
sleep 3
curl -s "$G/doctors/1/slots" | grep -q "\"id\":$SLOT," && ok "slot $SLOT available again" || ko "slot not released"
curl -s $G/notifications/me -H "Authorization: Bearer $PT" | grep -q "annul" && ok "cancellation notified" || ko "cancellation notification missing"

echo "10. Doctor registration -> profile created by doctor-service (user.registered event)"
EMAIL="dr.test$RANDOM@medibook.com"
NT=$(curl -s -X POST $G/auth/register -H 'Content-Type: application/json' -d "{\"firstName\":\"Test\",\"lastName\":\"Docteur\",\"email\":\"$EMAIL\",\"password\":\"secret123\",\"role\":\"DOCTOR\",\"specialty\":\"Neurologie\",\"city\":\"Bizerte\"}" | json "d['token']")
sleep 3
code=$(curl -s -o /tmp/me.json -w '%{http_code}' $G/doctors/me -H "Authorization: Bearer $NT")
[ "$code" = 200 ] && ok "doctor profile exists ($(cat /tmp/me.json | json "d['specialty']"))" || ko "profile -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST $G/doctors/me/slots -H "Authorization: Bearer $NT" -H 'Content-Type: application/json' -d "{\"date\":\"$(date -d tomorrow +%F 2>/dev/null || date -v+1d +%F)\",\"startTime\":\"09:00\",\"endTime\":\"10:00\",\"durationMinutes\":20}")
[ "$code" = 201 ] && ok "doctor created 3 slots" || ko "create slots -> $code"

echo
[ -z "$FAILED" ] && echo "ALL CHECKS PASSED" || { echo "SOME CHECKS FAILED"; exit 1; }
