<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$config = require __DIR__ . '/../config/config.php';

function sendJson(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function readJsonFile(string $path, string $label): array {
    if (!is_file($path) || !is_readable($path)) {
        throw new RuntimeException("The {$label} data file is missing or unreadable.");
    }

    $decoded = json_decode((string)file_get_contents($path), true);

    if (!is_array($decoded) || json_last_error() !== JSON_ERROR_NONE) {
        throw new RuntimeException("The {$label} data file contains invalid JSON.");
    }

    return $decoded;
}

function safeText($value, string $fallback = ''): string {
    if (!is_string($value) || trim($value) === '') {
        return $fallback;
    }
    return trim(strip_tags($value));
}

function calculateMatch(string $genre, array $profile): int {
    $bestWeight = 0.0;
    foreach (($profile['preferred_genres'] ?? []) as $preference) {
        $preferred = strtolower((string)($preference['genre'] ?? ''));
        $eventGenre = strtolower($genre);
        $weight = (float)($preference['weight'] ?? 0);
        if ($preferred !== '' && ($preferred === $eventGenre || str_contains($eventGenre, $preferred) || str_contains($preferred, $eventGenre))) {
            $bestWeight = max($bestWeight, $weight);
        }
    }

    // Transparent prototype score: genre match weight mapped to a 65–98 range.
    return (int)round(65 + ($bestWeight * 33));
}

try {
    $eventsData = readJsonFile($config['data_files']['events'], 'events');
    $venuesData = readJsonFile($config['data_files']['venues'], 'venues');
    $profileData = readJsonFile($config['data_files']['profile'], 'music profile');

    $venuesById = [];
    foreach (($venuesData['venues'] ?? []) as $venue) {
        $id = safeText($venue['venue_id'] ?? '');
        if ($id !== '') {
            $venuesById[$id] = $venue;
        }
    }

    $events = [];
    $unmatchedVenueCount = 0;

    foreach (($eventsData['events'] ?? []) as $event) {
        $venueId = safeText($event['venue_id'] ?? '');
        $venue = $venuesById[$venueId] ?? null;

        if (!$venue) {
            $unmatchedVenueCount++;
            continue;
        }

        $latitude = filter_var($venue['latitude'] ?? null, FILTER_VALIDATE_FLOAT);
        $longitude = filter_var($venue['longitude'] ?? null, FILTER_VALIDATE_FLOAT);
        $date = safeText($event['date'] ?? '');

        if ($latitude === false || $longitude === false || $date === '') {
            continue;
        }

        $artist = safeText($event['artist'] ?? $event['event_name'] ?? 'Live music');
        $genre = safeText($event['genre'] ?? 'Live Music');

        $ticketSearch = safeText($event['ticket_search'] ?? $artist);
        $ticketUrl = 'https://www.ticketmaster.ca/search?q=' . rawurlencode($ticketSearch);

        $events[] = [
            'id' => safeText($event['id'] ?? ''),
            'name' => safeText($event['event_name'] ?? $artist),
            'artist' => $artist,
            'venue' => safeText($venue['name'] ?? 'Venue to be announced'),
            'venueId' => $venueId,
            'address' => safeText($venue['address'] ?? 'Toronto, ON, Canada'),
            'neighbourhood' => safeText($venue['neighbourhood'] ?? ''),
            'area' => safeText($venue['area'] ?? 'downtown'),
            'date' => $date,
            'time' => safeText($event['time'] ?? ''),
            'genre' => $genre,
            'latitude' => (float)$latitude,
            'longitude' => (float)$longitude,
            'price' => safeText($event['price_note'] ?? 'Check ticket provider'),
            'ticketUrl' => $ticketUrl,
            'mapsUrl' => safeText($venue['maps_url'] ?? ''),
            'sourceStatus' => safeText($event['event_status'] ?? 'illustrative'),
            'matchScore' => calculateMatch($genre, $profileData)
        ];
    }

    usort($events, static fn(array $a, array $b): int => strcmp($a['date'] . $a['time'], $b['date'] . $b['time']));

    sendJson([
        'success' => true,
        'mode' => 'curated_multi_source',
        'city' => $config['city'],
        'country' => $config['country'],
        'generatedAt' => date(DATE_ATOM),
        'dataStatus' => $eventsData['data_status'] ?? 'illustrative',
        'notice' => $eventsData['notice'] ?? 'Curated prototype data.',
        'total' => count($events),
        'unmatchedVenueRecords' => $unmatchedVenueCount,
        'sources' => [
            ['name' => 'Concert events', 'file' => 'data/events.json', 'records' => count($eventsData['events'] ?? [])],
            ['name' => 'Venue directory', 'file' => 'data/venues.json', 'records' => count($venuesData['venues'] ?? [])],
            ['name' => 'Music preferences', 'file' => 'data/music-profile.json', 'records' => count($profileData['preferred_genres'] ?? [])]
        ],
        'matchingMethod' => 'Genre preference weight mapped to a transparent 65–98 prototype score.',
        'events' => $events
    ]);
} catch (Throwable $error) {
    sendJson([
        'success' => false,
        'message' => $error->getMessage()
    ], 500);
}
