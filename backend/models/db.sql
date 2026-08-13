-- Schema PostgreSQL - GED Ministérielle (Gestion Électronique des Documents & Archives)

-- Drop existing tables if re-initializing
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS workflow_steps CASCADE;
DROP TABLE IF EXISTS workflows CASCADE;
DROP TABLE IF EXISTS archives CASCADE;
DROP TABLE IF EXISTS retention_rules CASCADE;
DROP TABLE IF EXISTS document_metadata CASCADE;
DROP TABLE IF EXISTS document_versions CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- Extension uuid
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table Roles
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Permissions
CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    code VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
);

-- Table Role_Permissions
CREATE TABLE role_permissions (
    role_id INT REFERENCES roles(id) ON DELETE CASCADE,
    permission_id INT REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- Table Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    matricule VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    service VARCHAR(100) NOT NULL,
    role_id INT REFERENCES roles(id),
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Table Documents
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reference VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    service_emitter VARCHAR(100) NOT NULL,
    document_type VARCHAR(50) NOT NULL, -- Arrêté, Note de service, Contrat, Décret, Rapport
    confidentiality VARCHAR(30) NOT NULL DEFAULT 'PUBLIC', -- PUBLIC, INTERNE, RESTREINT, CONFIDENTIEL DÉFENSE
    current_version VARCHAR(10) DEFAULT '1.0',
    file_path VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    file_extension VARCHAR(10) NOT NULL,
    status VARCHAR(30) DEFAULT 'EN_ATTENTE_VALIDATION', -- EN_ATTENTE_VALIDATION, VALIDE, ARCHIVE, REJETTE, EN_DESTRUCTION
    author_id UUID REFERENCES users(id),
    ocr_status VARCHAR(30) DEFAULT 'TRAITEMENT_OCR', -- EN_ATTENTE, TRAITEMENT_OCR, INDEXATION, TERMINE, ECHEC
    ocr_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Document Versions
CREATE TABLE document_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    version_number VARCHAR(10) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    created_by UUID REFERENCES users(id),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Document Metadata
CREATE TABLE document_metadata (
    id SERIAL PRIMARY KEY,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    meta_key VARCHAR(100) NOT NULL,
    meta_value TEXT NOT NULL
);

-- Table Retention Rules (Cycle de vie)
CREATE TABLE retention_rules (
    id SERIAL PRIMARY KEY,
    document_type VARCHAR(50) UNIQUE NOT NULL,
    retention_years INT NOT NULL DEFAULT 5,
    final_disposition VARCHAR(50) NOT NULL DEFAULT 'DESTRUCTION', -- DESTRUCTION, ARCHIVAGE_DEFINITIF
    description TEXT
);

-- Table Archives
CREATE TABLE archives (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiration_date DATE NOT NULL,
    storage_box VARCHAR(50),
    physical_location VARCHAR(100),
    status VARCHAR(30) DEFAULT 'CONSERVE' -- CONSERVE, EXPIRATION_PROCHE, DESTRUITE
);

-- Table Workflows
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    current_step INT DEFAULT 1,
    total_steps INT DEFAULT 3,
    status VARCHAR(30) DEFAULT 'EN_COURS', -- EN_COURS, VALIDE, REJETTE
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table Workflow Steps
CREATE TABLE workflow_steps (
    id SERIAL PRIMARY KEY,
    workflow_id UUID REFERENCES workflows(id) ON DELETE CASCADE,
    step_number INT NOT NULL,
    role_required VARCHAR(50) NOT NULL,
    validator_id UUID REFERENCES users(id),
    status VARCHAR(30) DEFAULT 'EN_ATTENTE', -- EN_ATTENTE, VALIDE, REJETTE
    comments TEXT,
    signature_hash VARCHAR(255),
    signed_at TIMESTAMP
);

-- Table Audit Logs (Chantiers infalsifiables SHA-256)
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id UUID REFERENCES users(id),
    user_matricule VARCHAR(50),
    user_name VARCHAR(150),
    action_type VARCHAR(50) NOT NULL, -- CONNEXION, CONSULTATION, TELECHARGEMENT, MODIFICATION, SUPPRESSION, VALIDATION
    document_id UUID,
    document_reference VARCHAR(50),
    ip_address VARCHAR(45) NOT NULL,
    previous_hash VARCHAR(64) NOT NULL,
    current_hash VARCHAR(64) NOT NULL
);

-- Table Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) DEFAULT 'INFO', -- INFO, WARNING, SUCCESS, DANGER
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SEED INITIAL DATA

INSERT INTO roles (id, name, description) VALUES
(1, 'Agent', 'Agent ministériel avec droits de consultation et dépôt de documents'),
(2, 'Archiviste', 'Gestionnaire des archives, validation, indexation et cycle de conservation'),
(3, 'Administrateur', 'Gestion complète des utilisateurs, sécurité, audit et configuration système');

INSERT INTO permissions (id, code, description) VALUES
(1, 'DOC_VIEW', 'Consulter les documents'),
(2, 'DOC_DEPOSIT', 'Déposer de nouveaux documents'),
(3, 'DOC_VALIDATE', 'Valider les étapes de workflow'),
(4, 'DOC_ARCHIVE', 'Archiver et gérer le cycle de vie'),
(5, 'USER_MANAGE', 'Gérer les comptes utilisateurs et rôles'),
(6, 'AUDIT_READ', 'Consulter les journaux de sécurité et d audit');

INSERT INTO role_permissions (role_id, permission_id) VALUES
(1, 1), (1, 2),
(2, 1), (2, 2), (2, 3), (2, 4),
(3, 1), (3, 2), (3, 3), (3, 4), (3, 5), (3, 6);

-- Users (Mots de passe hashés bcrypt pour "password123": $2a$10$wE99Y.9M3xYw11O/W1f3aO0s3iH1L9G/...)
INSERT INTO users (id, matricule, full_name, email, password_hash, service, role_id) VALUES
('11111111-1111-1111-1111-111111111111', 'AG-2024-88', 'Jean Dupont', 'j.dupont@ministere.gouv.fr', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Direction Juridique', 1),
('22222222-2222-2222-2222-222222222222', 'ARC-2024-05', 'Marie Curie', 'm.curie@ministere.gouv.fr', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Service des Archives', 2),
('33333333-3333-3333-3333-333333333333', 'ADM-2024-01', 'Alexandre Benalla', 'admin@ministere.gouv.fr', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Direction des Systèmes d Information', 3);

-- Rules retention
INSERT INTO retention_rules (document_type, retention_years, final_disposition, description) VALUES
('Arrêté', 10, 'ARCHIVAGE_DEFINITIF', 'Conservation légale des arrêtés ministériels'),
('Note de service', 3, 'DESTRUCTION', 'Notes internes d organisation'),
('Contrat', 15, 'ARCHIVAGE_DEFINITIF', 'Contrats publics et marchés d État'),
('Décret', 30, 'ARCHIVAGE_DEFINITIF', 'Décrets réglementaires d application');
