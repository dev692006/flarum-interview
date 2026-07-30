<?php

namespace Dev692006\Interview\Listener;

use Carbon\Carbon;
use Dev692006\Interview\FieldRepository;
use Flarum\User\Event\Saving;
use Illuminate\Support\Arr;
use Illuminate\Validation\ValidationException;

class SaveInterview
{
    public const STATUSES = ['pending', 'approved', 'rejected'];

    /**
     * @var FieldRepository
     */
    private $fields;

    public function __construct(FieldRepository $fields)
    {
        $this->fields = $fields;
    }

    public function handle(Saving $event): void
    {
        $attributes = (array) Arr::get($event->data, 'attributes', []);

        if (!$event->user->exists && $event->actor->isGuest()) {
            $answers = $this->validateAnswers(
                Arr::get($attributes, 'interviewAnswers', [])
            );

            $event->user->interview_answers = json_encode($answers, JSON_UNESCAPED_UNICODE);
            $event->user->interview_status = 'pending';

            return;
        }

        if ($event->user->exists && array_key_exists('interviewStatus', $attributes)) {
            $event->actor->assertPermission(
                $event->actor->isAdmin() || $event->actor->hasPermission('dev692006-interview.review')
            );

            $status = (string) $attributes['interviewStatus'];

            if (!in_array($status, self::STATUSES, true)) {
                throw ValidationException::withMessages([
                    'interviewStatus' => 'Invalid interview status.',
                ]);
            }

            $event->user->interview_status = $status;
            $event->user->interview_reviewed_by = $event->actor->id;
            $event->user->interview_reviewed_at = Carbon::now();
        }
    }

    private function validateAnswers($submitted): array
    {
        if (!is_array($submitted)) {
            throw ValidationException::withMessages([
                'interviewAnswers' => 'Interview answers must be an object.',
            ]);
        }

        $answers = [];
        $errors = [];

        foreach ($this->fields->active() as $field) {
            $key = $field['id'];
            $value = $submitted[$key] ?? null;
            $errorKey = "interviewAnswers.$key";

            if ($field['type'] === 'textarea') {
                $value = is_scalar($value) ? trim((string) $value) : '';

                if ($field['required'] && $value === '') {
                    $errors[$errorKey] = 'This field is required.';
                } elseif (mb_strlen($value) > 5000) {
                    $errors[$errorKey] = 'This field may not exceed 5000 characters.';
                }

                if ($value !== '') {
                    $answers[$key] = $value;
                }

                continue;
            }

            if (in_array($field['type'], ['checkbox', 'multi-select'], true)) {
                $value = is_array($value)
                    ? array_values(array_unique(array_map('strval', $value)))
                    : [];

                if ($field['required'] && count($value) === 0) {
                    $errors[$errorKey] = 'Select at least one option.';
                } elseif (count(array_diff($value, $field['options'])) > 0) {
                    $errors[$errorKey] = 'One or more selected options are invalid.';
                }

                if (count($value) > 0) {
                    $answers[$key] = $value;
                }

                continue;
            }

            $value = is_scalar($value) ? (string) $value : '';

            if ($field['required'] && $value === '') {
                $errors[$errorKey] = 'Select an option.';
            } elseif ($value !== '' && !in_array($value, $field['options'], true)) {
                $errors[$errorKey] = 'The selected option is invalid.';
            }

            if ($value !== '') {
                $answers[$key] = $value;
            }
        }

        if ($errors) {
            throw ValidationException::withMessages($errors);
        }

        return $answers;
    }
}
