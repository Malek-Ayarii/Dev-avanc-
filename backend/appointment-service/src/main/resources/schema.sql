CREATE TABLE IF NOT EXISTS appointments (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    slot_id       BIGINT       NOT NULL,
    doctor_id     BIGINT       NOT NULL,
    doctor_email  VARCHAR(255) NOT NULL,
    doctor_name   VARCHAR(255) NOT NULL,
    specialty     VARCHAR(255),
    patient_id    BIGINT,
    patient_email VARCHAR(255) NOT NULL,
    patient_name  VARCHAR(255) NOT NULL,
    start_time    TIMESTAMP    NOT NULL,
    end_time      TIMESTAMP    NOT NULL,
    reason        VARCHAR(1000),
    status        VARCHAR(20)  NOT NULL,
    created_at    TIMESTAMP    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_appt_patient ON appointments (patient_email);
CREATE INDEX IF NOT EXISTS idx_appt_doctor ON appointments (doctor_email);
