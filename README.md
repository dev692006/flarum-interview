# Interview

Free registration interviews with moderator approval for Flarum.

Administrators build custom questions in the extension page. New users answer
them directly in Flarum's sign-up modal. Their account remains read-only until
a moderator approves or rejects the interview.

## Field types

- Long text
- Checkboxes
- Radio buttons
- Select
- Multi-select

Each field supports a title, description, required/optional state, active state,
choice options, and ordering.

## Requirements

- Flarum 1.8
- PHP version supported by Flarum

## Installation

```bash
composer require dev692006/flarum-interview
php flarum migrate
php flarum cache:clear
```

Enable **Interview** in the admin dashboard. Open its extension page to create
fields, then grant **Review and decide registration interviews** to the desired
moderator group.

## Moderation

Open a user's profile and select **Interview**. Reviewers see all submitted
answers and can approve or reject the application.

Existing users are unaffected. Only accounts created while Interview is enabled
receive an interview status.

## Privacy

Answers are exposed through the API only to the applicant and users with the
review permission.

## License

MIT
