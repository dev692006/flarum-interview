<?php

namespace Dev692006\Interview;

use Flarum\Settings\SettingsRepositoryInterface;

class FieldRepository
{
    public const TYPES = ['textarea', 'checkbox', 'radio', 'select', 'multi-select'];

    /**
     * @var SettingsRepositoryInterface
     */
    private $settings;

    public function __construct(SettingsRepositoryInterface $settings)
    {
        $this->settings = $settings;
    }

    public function all(): array
    {
        $fields = json_decode($this->settings->get('dev692006-interview.fields', '[]'), true);

        if (!is_array($fields)) {
            return [];
        }

        $normalized = [];

        foreach ($fields as $field) {
            if (!is_array($field)) {
                continue;
            }

            $id = preg_replace('/[^a-zA-Z0-9_-]/', '', (string) ($field['id'] ?? ''));
            $type = (string) ($field['type'] ?? '');
            $title = trim((string) ($field['title'] ?? ''));

            if ($id === '' || $title === '' || !in_array($type, self::TYPES, true)) {
                continue;
            }

            $options = [];

            foreach ((array) ($field['options'] ?? []) as $option) {
                $option = trim((string) $option);

                if ($option !== '' && !in_array($option, $options, true)) {
                    $options[] = mb_substr($option, 0, 255);
                }
            }

            $normalized[] = [
                'id' => $id,
                'type' => $type,
                'title' => mb_substr($title, 0, 255),
                'description' => mb_substr(trim((string) ($field['description'] ?? '')), 0, 1000),
                'required' => (bool) ($field['required'] ?? false),
                'active' => (bool) ($field['active'] ?? true),
                'options' => $type === 'textarea' ? [] : array_slice($options, 0, 100),
            ];
        }

        return $normalized;
    }

    public function active(): array
    {
        return array_values(array_filter($this->all(), function (array $field) {
            return $field['active'];
        }));
    }
}
