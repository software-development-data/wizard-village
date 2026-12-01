<?php
/**
 * Server-Authoritative Farm Harvest & Thief Counter API (Hostinger PHP + MySQL)
 * Dùng TRANSACTION + SELECT ... FOR UPDATE để chống hack thời gian F12 & race condition.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

$pdo = new PDO('mysql:host=localhost;dbname=lang_phu_thuy;charset=utf8mb4', 'DB_USER', 'DB_PASS', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
]);

$playerId = (int)($_POST['player_id'] ?? 0);
$slotIndex = (int)($_POST['slot_index'] ?? 0);
$action = $_POST['action'] ?? 'harvest'; // harvest | steal
$now = time(); // Chỉ tin Unix Timestamp phía máy chủ

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare('SELECT * FROM farm_plots WHERE player_id = ? AND slot_index = ? FOR UPDATE');
    $stmt->execute([$playerId, $slotIndex]);
    $plot = $stmt->fetch();
    if (!$plot) {
        throw new RuntimeException('Ô đất không tồn tại.');
    }

    if ($action === 'harvest') {
        if ((int)$plot['step'] < 5 || empty($plot['herb_id'])) {
            throw new RuntimeException('Linh thảo chưa đủ điều kiện thu hoạch.');
        }
        $elapsed = $now - (int)$plot['planted_at'];
        if ($elapsed < (int)$plot['grow_duration']) {
            throw new RuntimeException('Chưa đủ thời gian sinh trưởng (Anti-Cheat Server Time).');
        }
        if ($elapsed >= (int)$plot['grow_duration'] + 86400) {
            $pdo->prepare('UPDATE farm_plots SET step = 7 WHERE id = ?')->execute([$plot['id']]);
            $pdo->commit();
            echo json_encode(['ok' => false, 'wilted' => true, 'msg' => 'Linh thảo đã héo úa do quá hạn 24h!']);
            exit;
        }

        // Thu hoạch hợp lệ
        $pdo->prepare('UPDATE farm_plots SET step = 0, herb_id = NULL, planted_at = 0, bugged = 0 WHERE id = ?')->execute([$plot['id']]);
        $pdo->prepare('UPDATE players SET gold = gold + 500, updated_at = ? WHERE id = ?')->execute([$now, $playerId]);
        $pdo->commit();
        echo json_encode(['ok' => true, 'msg' => 'Thu hoạch thành công theo đồng hồ máy chủ!']);
        exit;
    }

    if ($action === 'steal') {
        $thiefId = (int)($_POST['thief_id'] ?? 0);
        $petStmt = $pdo->prepare('SELECT id FROM player_pets WHERE player_id = ? AND is_active = 1 AND (tier = "SSR" OR farm_guard = 1) LIMIT 1');
        $petStmt->execute([$playerId]);
        $hasGuard = $plot['trap_type'] !== 'none' || (bool)$petStmt->fetch();

        if ($hasGuard) {
            // Phạt kẻ trộm 5.000 Vàng chuyển cho chủ vườn
            $pdo->prepare('UPDATE players SET gold = GREATEST(0, CAST(gold AS SIGNED) - 5000) WHERE id = ?')->execute([$thiefId]);
            $pdo->prepare('UPDATE players SET gold = gold + 5000 WHERE id = ?')->execute([$playerId]);
            $pdo->prepare('UPDATE farm_plots SET trap_type = "none" WHERE id = ?')->execute([$plot['id']]);
            $pdo->commit();
            echo json_encode(['ok' => false, 'caught' => true, 'fine' => 5000, 'msg' => 'Bẫy / Pet SSR phản công! Phạt kẻ trộm 5.000 Vàng.']);
            exit;
        }
    }

    $pdo->commit();
    echo json_encode(['ok' => true]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
