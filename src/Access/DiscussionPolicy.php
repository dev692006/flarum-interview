<?php

namespace Dev692006\Interview\Access;

use Flarum\Discussion\Discussion;
use Flarum\User\Access\AbstractPolicy;
use Flarum\User\User;

class DiscussionPolicy extends AbstractPolicy
{
    public function can(User $actor, string $ability, Discussion $discussion)
    {
        if (in_array($actor->interview_status, ['pending', 'rejected'], true) && $ability !== 'view') {
            return $this->deny();
        }
    }
}
