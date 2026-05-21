<?php

namespace App\Services;

use App\Models\Notification;

class NotificationService
{
    /**
     * Send an in-app notification to a user.
     *
     * @param string $userId    UUID of the recipient profile
     * @param string $type      Notification type enum value
     * @param string $message   Human-readable notification message (Bahasa Indonesia)
     * @param string|null $relatedId UUID of the related entity (RFQ, order, bid, etc.)
     */
    public function send(string $userId, string $type, string $message, ?string $relatedId = null): Notification
    {
        return Notification::create([
            'user_id'    => $userId,
            'type'       => $type,
            'message'    => $message,
            'related_id' => $relatedId,
            'is_read'    => false,
        ]);
    }

    /**
     * Send a notification to multiple users at once.
     *
     * @param array<string> $userIds
     */
    public function sendToMany(array $userIds, string $type, string $message, ?string $relatedId = null): void
    {
        $now = now();
        $rows = array_map(fn($uid) => [
            'id'         => \Illuminate\Support\Str::uuid()->toString(),
            'user_id'    => $uid,
            'type'       => $type,
            'message'    => $message,
            'related_id' => $relatedId,
            'is_read'    => false,
            'created_at' => $now,
            'updated_at' => $now,
        ], $userIds);

        Notification::insert($rows);
    }
}
