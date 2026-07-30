import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import LinkButton from 'flarum/common/components/LinkButton';
import SignUpModal from 'flarum/forum/components/SignUpModal';
import UserPage from 'flarum/forum/components/UserPage';
import Stream from 'flarum/common/utils/Stream';
import InterviewPage from './InterviewPage';

declare const m: any;

interface InterviewField {
  id: string;
  type: 'textarea' | 'checkbox' | 'radio' | 'select' | 'multi-select';
  title: string;
  description: string;
  required: boolean;
  active: boolean;
  options: string[];
}

type Answer = string | string[];
type InterviewSignUpModal = SignUpModal & {
  interviewAnswers: Record<string, Answer>;
};

function fields(): InterviewField[] {
  const configured = app.forum.attribute<InterviewField[]>('interviewFields');
  return Array.isArray(configured) ? configured.filter((field) => field.active && field.title) : [];
}

app.initializers.add('dev692006-interview', () => {
  app.routes['dev692006-interview.review'] = {
    path: '/u/:username/interview',
    component: InterviewPage,
  };

  extend(SignUpModal.prototype, 'oninit', function () {
    (this as InterviewSignUpModal).interviewAnswers = {};
  });

  extend(SignUpModal.prototype, 'fields', function (items) {
    const modal = this as InterviewSignUpModal;
    const configured = fields();

    if (configured.length) {
      items.add(
        'interview',
        m(
          '.InterviewSignUp',
          configured.map((field) => renderField(field, modal))
        ),
        -10
      );
    }
  });

  extend(SignUpModal.prototype, 'submitData', function (data) {
    (data as any).interviewAnswers = (this as InterviewSignUpModal).interviewAnswers;
  });

  extend(UserPage.prototype, 'navItems', function (items) {
    const status = this.user?.attribute<string | null>('interviewStatus');

    if (status) {
      items.add(
        'interview',
        LinkButton.component(
          {
            href: app.route('dev692006-interview.review', { username: this.user?.slug() }),
            icon: 'fas fa-clipboard-check',
          },
          app.translator.trans('dev692006-interview.forum.review.nav')
        ),
        80
      );
    }
  });
});

function renderField(field: InterviewField, modal: InterviewSignUpModal) {
  const current = modal.interviewAnswers[field.id];
  const set = (value: Answer) => {
    modal.interviewAnswers[field.id] = value;
  };

  let input;

  if (field.type === 'textarea') {
    input = m('textarea.FormControl', {
      name: `interviewAnswers.${field.id}`,
      rows: 5,
      maxlength: 5000,
      required: field.required,
      value: typeof current === 'string' ? current : '',
      oninput: (event: InputEvent) => set((event.target as HTMLTextAreaElement).value),
    });
  } else if (field.type === 'select' || field.type === 'multi-select') {
    input = m(
      'select.FormControl',
      {
        name: `interviewAnswers.${field.id}`,
        multiple: field.type === 'multi-select',
        required: field.required,
        value: current || (field.type === 'multi-select' ? [] : ''),
        onchange: (event: InputEvent) => {
          const select = event.target as HTMLSelectElement;
          set(field.type === 'multi-select' ? Array.from(select.selectedOptions).map((option) => option.value) : select.value);
        },
      },
      [field.type === 'select' ? m('option', { value: '' }, '') : null, ...field.options.map((option) => m('option', { value: option }, option))]
    );
  } else {
    const selected = Array.isArray(current) ? current : [];
    input = m(
      '.InterviewOptions',
      field.options.map((option) => {
        const checked = field.type === 'radio' ? current === option : selected.includes(option);

        return m('label.InterviewOption', [
          m('input', {
            type: field.type,
            name: `interviewAnswers.${field.id}`,
            value: option,
            checked,
            onchange: (event: InputEvent) => {
              const enabled = (event.target as HTMLInputElement).checked;

              if (field.type === 'radio') {
                set(option);
              } else {
                set(enabled ? [...selected, option] : selected.filter((value) => value !== option));
              }
            },
          }),
          m('span', option),
        ]);
      })
    );
  }

  return m('.Form-group.InterviewField', [
    m('label', [field.title, field.required ? m('span.InterviewField-required', ' *') : null]),
    field.description ? m('p.helpText', field.description) : null,
    input,
  ]);
}
