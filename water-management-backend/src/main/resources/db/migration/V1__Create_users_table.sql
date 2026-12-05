CREATE TABLE IF NOT EXISTS users (

                                     id BIGSERIAL PRIMARY KEY,

                                     full_name VARCHAR(100),

    email VARCHAR(100) UNIQUE NOT NULL,

    phone_number VARCHAR(20),

    password VARCHAR(255),

    community_name VARCHAR(150),

    address VARCHAR(255),

    city VARCHAR(100),

    state VARCHAR(100),

    pincode VARCHAR(10),

    total_flats INTEGER,

    created_at VARCHAR(50),

    role VARCHAR(30),

    status VARCHAR(30)
    );