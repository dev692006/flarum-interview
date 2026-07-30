<?php

namespace Dev692006\Interview\Access;

use Flarum\Post\Post;
use Flarum\User\Access\AbstractPolicy;
use Flarum\User\User;

class PostPolicy extends AbstractPolicy
{
    public function can(User $actor, string $ability, Post $post)
    {
        if (in_array($actor->interview_status, ['pending', 'rejected'], true) && $ability !== 'view') {
            return $this->deny();
        }
    }
}
