<?php

namespace Dev692006\Interview\Api;

use Flarum\Api\Serializer\UserSerializer;
use Flarum\User\User;

class UserAttributes
{
    public function __invoke(UserSerializer $serializer, User $user): array
    {
        $actor = $serializer->getActor();
        $canReview = $actor->isAdmin() || $actor->hasPermission('dev692006-interview.review');
        $canSee = $canReview || (!$actor->isGuest() && $actor->id === $user->id);

        if (!$canSee || $user->interview_status === null) {
            return [];
        }

        return [
            'interviewStatus' => $user->interview_status,
            'interviewAnswers' => json_decode($user->interview_answers ?: '{}', true) ?: [],
            'canReviewInterview' => $canReview,
        ];
    }
}
