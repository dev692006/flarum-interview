<?php

namespace Dev692006\Interview\Access;

use Flarum\User\Access\AbstractPolicy;
use Flarum\User\User;

class GlobalPolicy extends AbstractPolicy
{
    public function can(User $actor, string $ability)
    {
        if (in_array($actor->interview_status, ['pending', 'rejected'], true) && $ability === 'startDiscussion') {
            return $this->deny();
        }
    }
}
