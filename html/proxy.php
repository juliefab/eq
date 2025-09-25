<?php
// proxy.php
// Local-data mode: serve data/executives.json instead of calling the remote API.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// ▼▼▼ Previous remote API code (kept for reference; now disabled) ▼▼▼
/*
$apiKey = "hP1aza568kE0IkBNbF8LAL3jNSAaSIsGTtehjZ8gYNH9hqSVdRJftanOP5D82KrBPq4agmbUWNgxAUxVMnhw";
$url    = "https://execatlas.equilar.com/bsp/profile/publicNewsFeed";
$payload = [
  "eventType" => [
    "REMOVED_FROM_WEBSITE",
    "RESIGNATION",
    "NEW_POSITION",
    "TITLE_CHANGE"
  ],
];

$ch = curl_init($url);
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST           => true,
  CURLOPT_HTTPHEADER     => [
    "Content-Type: application/json",
    "Accept: application/json",
    "x-api-key: {$apiKey}",
  ],
  CURLOPT_POSTFIELDS     => json_encode($payload, JSON_UNESCAPED_SLASHES),
  CURLOPT_TIMEOUT        => 20,
  CURLOPT_CONNECTTIMEOUT => 10,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
if ($response === false) {
  http_response_code(502);
  echo json_encode([
    "error" => "Bad Gateway",
    "message" => "Failed calling upstream API",
    "curl_error" => curl_error($ch),
  ]);
  curl_close($ch);
  exit;
}
curl_close($ch);
http_response_code($httpCode >= 200 && $httpCode < 300 ? 200 : ($httpCode ?: 502));
echo $response;
exit;
*/
// ▲▲▲ End remote section ▲▲▲

// --- Local JSON fallback ---
$localPath = __DIR__ . '/sample-executives.json';
if (!is_file($localPath)) {
  http_response_code(500);
  echo json_encode([
    "error" => "FileNotFound",
    "message" => "Expected data file not found at sample-executives.json"
  ]);
  exit;
}

$content = file_get_contents($localPath);
if ($content === false) {
  http_response_code(500);
  echo json_encode([
    "error" => "ReadError",
    "message" => "Unable to read data/executives.json"
  ]);
  exit;
}

// Validate JSON so the client always gets valid JSON back.
$decoded = json_decode($content, true);
if (json_last_error() !== JSON_ERROR_NONE) {
  http_response_code(500);
  echo json_encode([
    "error" => "InvalidJSON",
    "message" => "data/executives.json is not valid JSON",
    "json_error" => json_last_error_msg()
  ]);
  exit;
}

// OK – return the file contents exactly (keeps your chosen shape: array or {data:[...]})
http_response_code(200);
echo $content;
