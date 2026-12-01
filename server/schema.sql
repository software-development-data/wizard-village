-- Lược đồ MySQL Server-Authoritative cho Làng Phù Thủy (Hostinger)
-- Chống gian lận F12 / Hack thời gian bằng Unix Timestamp phía máy chủ & ràng buộc Stat Cap 201

CREATE TABLE IF NOT EXISTS players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(40) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  academy ENUM('hoa', 'thuy', 'loi') NOT NULL DEFAULT 'hoa',
  hat_style ENUM('witch', 'nonla', 'none') NOT NULL DEFAULT 'witch',
  level SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  exp BIGINT UNSIGNED NOT NULL DEFAULT 0,
  stat_points INT UNSIGNED NOT NULL DEFAULT 10,
  stat_str TINYINT UNSIGNED NOT NULL DEFAULT 10 CHECK (stat_str <= 201),
  stat_agi TINYINT UNSIGNED NOT NULL DEFAULT 10 CHECK (stat_agi <= 201),
  stat_vit TINYINT UNSIGNED NOT NULL DEFAULT 10 CHECK (stat_vit <= 201),
  stat_int TINYINT UNSIGNED NOT NULL DEFAULT 10 CHECK (stat_int <= 201),
  stat_spi TINYINT UNSIGNED NOT NULL DEFAULT 10 CHECK (stat_spi <= 201),
  gold BIGINT UNSIGNED NOT NULL DEFAULT 8500,
  diamonds INT UNSIGNED NOT NULL DEFAULT 35,
  current_province VARCHAR(32) NOT NULL DEFAULT 'hanoi',
  created_at INT UNSIGNED NOT NULL,
  updated_at INT UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS player_waypoints (
  player_id INT NOT NULL,
  province_id VARCHAR(32) NOT NULL,
  unlocked_at INT UNSIGNED NOT NULL,
  PRIMARY KEY (player_id, province_id),
  CONSTRAINT fk_wp_player FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS farm_plots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  slot_index TINYINT UNSIGNED NOT NULL,
  step TINYINT UNSIGNED NOT NULL DEFAULT 0, -- 0..7 (Vòng lặp 8 bước)
  herb_id VARCHAR(32) DEFAULT NULL,
  planted_at INT UNSIGNED NOT NULL DEFAULT 0,
  grow_duration INT UNSIGNED NOT NULL DEFAULT 0,
  bugged TINYINT(1) NOT NULL DEFAULT 0,
  trap_type ENUM('none', 'bua_cam', 'linh_cau_bua') NOT NULL DEFAULT 'none',
  UNIQUE KEY uq_player_slot (player_id, slot_index),
  CONSTRAINT fk_farm_player FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS player_pets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  pet_code VARCHAR(32) NOT NULL,
  tier ENUM('A', 'S', 'SSR') NOT NULL DEFAULT 'A',
  is_active TINYINT(1) NOT NULL DEFAULT 0,
  farm_guard TINYINT(1) NOT NULL DEFAULT 0,
  created_at INT UNSIGNED NOT NULL,
  CONSTRAINT fk_pet_player FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS market_listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seller_id INT NOT NULL,
  item_type VARCHAR(32) NOT NULL,
  item_code VARCHAR(32) NOT NULL,
  qty INT UNSIGNED NOT NULL DEFAULT 1,
  currency ENUM('gold', 'diamond') NOT NULL DEFAULT 'gold',
  price BIGINT UNSIGNED NOT NULL,
  tax_rate DECIMAL(4,2) NOT NULL DEFAULT 0.05, -- 0.05 Vàng / 0.02 Kim Cương
  status ENUM('active', 'sold', 'cancelled') NOT NULL DEFAULT 'active',
  created_at INT UNSIGNED NOT NULL,
  CONSTRAINT fk_mkt_seller FOREIGN KEY (seller_id) REFERENCES players(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
