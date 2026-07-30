<?php

namespace Dev692006\Interview;

use Dev692006\Interview\Access\DiscussionPolicy;
use Dev692006\Interview\Access\GlobalPolicy;
use Dev692006\Interview\Access\PostPolicy;
use Dev692006\Interview\Api\UserAttributes;
use Dev692006\Interview\Listener\SaveInterview;
use Flarum\Api\Serializer\UserSerializer;
use Flarum\Discussion\Discussion;
use Flarum\Extend;
use Flarum\Post\Post;
use Flarum\User\Event\Saving;

return [
    (new Extend\Frontend('forum'))
        ->js(__DIR__.'/js/dist/forum.js')
        ->css(__DIR__.'/resources/less/forum.less')
        ->route('/u/{username}/interview', 'dev692006-interview.review'),

    (new Extend\Frontend('admin'))
        ->js(__DIR__.'/js/dist/admin.js')
        ->css(__DIR__.'/resources/less/admin.less'),

    new Extend\Locales(__DIR__.'/resources/locale'),

    (new Extend\Settings())
        ->default('dev692006-interview.fields', '[]')
        ->serializeToForum(
            'interviewFields',
            'dev692006-interview.fields',
            function ($value) {
                return json_decode($value, true) ?: [];
            }
        ),

    (new Extend\Event())
        ->listen(Saving::class, SaveInterview::class),

    (new Extend\ApiSerializer(UserSerializer::class))
        ->attributes(UserAttributes::class),

    (new Extend\Policy())
        ->globalPolicy(GlobalPolicy::class)
        ->modelPolicy(Discussion::class, DiscussionPolicy::class)
        ->modelPolicy(Post::class, PostPolicy::class),
];
