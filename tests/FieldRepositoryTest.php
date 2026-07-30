<?php

namespace Dev692006\Interview\Tests;

use Dev692006\Interview\FieldRepository;
use Flarum\Settings\SettingsRepositoryInterface;
use PHPUnit\Framework\TestCase;

class FieldRepositoryTest extends TestCase
{
    public function testItNormalizesConfiguredFields(): void
    {
        $settings = $this->createMock(SettingsRepositoryInterface::class);
        $settings->method('get')->willReturn(json_encode([
            [
                'id' => 'reason',
                'type' => 'textarea',
                'title' => 'Why join?',
                'description' => 'Tell us',
                'required' => true,
                'active' => true,
                'options' => ['ignored'],
            ],
            [
                'id' => 'invalid',
                'type' => 'unknown',
                'title' => 'Ignored',
            ],
        ]));

        $fields = (new FieldRepository($settings))->active();

        $this->assertCount(1, $fields);
        $this->assertSame('reason', $fields[0]['id']);
        $this->assertSame([], $fields[0]['options']);
        $this->assertTrue($fields[0]['required']);
    }
}
