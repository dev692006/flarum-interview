<?php

use Flarum\Database\Migration;

return Migration::addColumns('users', [
    'interview_answers' => ['text', 'nullable' => true],
    'interview_status' => ['string', 'length' => 20, 'nullable' => true],
    'interview_reviewed_by' => ['integer', 'unsigned' => true, 'nullable' => true],
    'interview_reviewed_at' => ['datetime', 'nullable' => true],
]);
