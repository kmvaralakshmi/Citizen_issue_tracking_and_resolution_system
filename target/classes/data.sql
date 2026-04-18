INSERT INTO roles (role_name) VALUES ('CITIZEN') ON DUPLICATE KEY UPDATE role_name = role_name;
INSERT INTO roles (role_name) VALUES ('ADMIN') ON DUPLICATE KEY UPDATE role_name = role_name;
INSERT INTO roles (role_name) VALUES ('DEPARTMENT_HEAD') ON DUPLICATE KEY UPDATE role_name = role_name;
INSERT INTO roles (role_name) VALUES ('FIELD_OFFICER') ON DUPLICATE KEY UPDATE role_name = role_name;
INSERT INTO roles (role_name) VALUES ('CONTRACTOR') ON DUPLICATE KEY UPDATE role_name = role_name;

INSERT INTO departments (department_name, description)
VALUES ('Roads and Transport', 'Road and street infrastructure issues')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO departments (department_name, description)
VALUES ('Public Health and Sanitation', 'Garbage, drainage, and public hygiene issues')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO departments (department_name, description)
VALUES ('Electricity and Utilities', 'Streetlight and utility faults')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO complaint_categories (category_name, default_department_id)
VALUES ('Pothole', (SELECT department_id FROM departments WHERE department_name = 'Roads and Transport'))
ON DUPLICATE KEY UPDATE default_department_id = VALUES(default_department_id);

INSERT INTO complaint_categories (category_name, default_department_id)
VALUES ('Garbage Overflow', (SELECT department_id FROM departments WHERE department_name = 'Public Health and Sanitation'))
ON DUPLICATE KEY UPDATE default_department_id = VALUES(default_department_id);

INSERT INTO complaint_categories (category_name, default_department_id)
VALUES ('Streetlight Not Working', (SELECT department_id FROM departments WHERE department_name = 'Electricity and Utilities'))
ON DUPLICATE KEY UPDATE default_department_id = VALUES(default_department_id);
