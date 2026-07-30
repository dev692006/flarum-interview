import app from 'flarum/admin/app';
import ExtensionPage from 'flarum/admin/components/ExtensionPage';
import saveSettings from 'flarum/admin/utils/saveSettings';

declare const m: any;

type FieldType = 'textarea' | 'checkbox' | 'radio' | 'select' | 'multi-select';

interface InterviewField {
  id: string;
  type: FieldType;
  title: string;
  description: string;
  required: boolean;
  active: boolean;
  options: string[];
}

const types: FieldType[] = ['textarea', 'checkbox', 'radio', 'select', 'multi-select'];

export default class InterviewPage extends ExtensionPage {
  fields: InterviewField[] = [];
  loading = false;

  oninit(vnode: any) {
    super.oninit(vnode);

    try {
      const stored = JSON.parse(app.data.settings['dev692006-interview.fields'] || '[]');
      this.fields = Array.isArray(stored) ? stored : [];
    } catch {
      this.fields = [];
    }
  }

  content() {
    return m('.ExtensionPage-settings.InterviewAdminPage', [
      m('.container', [
        m('h2', app.translator.trans('dev692006-interview.admin.title')),
        m('p.helpText', app.translator.trans('dev692006-interview.admin.subtitle')),
        this.fields.map((field, index) => this.fieldCard(field, index)),
        m('.InterviewAdminPage-actions', [
          m(
            'button.Button',
            {
              type: 'button',
              onclick: () => this.addField(),
            },
            app.translator.trans('dev692006-interview.admin.add_field')
          ),
          m(
            'button.Button.Button--primary',
            {
              type: 'button',
              disabled: this.loading,
              onclick: () => this.save(),
            },
            this.loading ? app.translator.trans('dev692006-interview.admin.saving') : app.translator.trans('dev692006-interview.admin.save')
          ),
        ]),
      ]),
    ]);
  }

  fieldCard(field: InterviewField, index: number) {
    const update = (values: Partial<InterviewField>) => {
      Object.assign(field, values);
    };

    return m(
      'fieldset.InterviewFieldCard',
      {
        className: field.active ? '' : 'InterviewFieldCard--inactive',
      },
      [
        m('.InterviewFieldCard-heading', [
          m('strong', `${index + 1}. ${field.title || app.translator.trans('dev692006-interview.admin.untitled')}`),
          m('.ButtonGroup', [
            m(
              'button.Button.Button--icon',
              {
                type: 'button',
                title: app.translator.trans('dev692006-interview.admin.move_up'),
                disabled: index === 0,
                onclick: () => this.move(index, -1),
              },
              m('i.fas.fa-arrow-up')
            ),
            m(
              'button.Button.Button--icon',
              {
                type: 'button',
                title: app.translator.trans('dev692006-interview.admin.move_down'),
                disabled: index === this.fields.length - 1,
                onclick: () => this.move(index, 1),
              },
              m('i.fas.fa-arrow-down')
            ),
          ]),
        ]),
        m('.Form-group', [
          m('label', app.translator.trans('dev692006-interview.admin.field_title')),
          m('input.FormControl', {
            value: field.title,
            maxlength: 255,
            oninput: (event: InputEvent) => update({ title: (event.target as HTMLInputElement).value }),
          }),
        ]),
        m('.Form-group', [
          m('label', app.translator.trans('dev692006-interview.admin.description')),
          m('textarea.FormControl', {
            value: field.description,
            rows: 2,
            maxlength: 1000,
            oninput: (event: InputEvent) => update({ description: (event.target as HTMLTextAreaElement).value }),
          }),
        ]),
        m('.InterviewFieldCard-grid', [
          m('.Form-group', [
            m('label', app.translator.trans('dev692006-interview.admin.type')),
            m(
              'select.FormControl',
              {
                value: field.type,
                onchange: (event: InputEvent) => update({ type: (event.target as HTMLSelectElement).value as FieldType }),
              },
              types.map((type) => m('option', { value: type }, app.translator.trans(`dev692006-interview.admin.types.${type}`)))
            ),
          ]),
          m('.Form-group.InterviewFieldCard-checks', [
            this.checkbox(app.translator.trans('dev692006-interview.admin.required'), field.required, (required) => update({ required })),
            this.checkbox(app.translator.trans('dev692006-interview.admin.active'), field.active, (active) => update({ active })),
          ]),
        ]),
        field.type !== 'textarea'
          ? m('.Form-group', [
              m('label', app.translator.trans('dev692006-interview.admin.options')),
              m(
                '.InterviewOptionEditor',
                field.options.map((option, optionIndex) =>
                  m('.InterviewOptionEditor-row', [
                    m('input.FormControl', {
                      value: option,
                      placeholder: app.translator.trans('dev692006-interview.admin.option_placeholder'),
                      maxlength: 255,
                      oninput: (event: InputEvent) => {
                        field.options[optionIndex] = (event.target as HTMLInputElement).value;
                      },
                    }),
                    m(
                      'button.Button.Button--icon',
                      {
                        type: 'button',
                        title: app.translator.trans('dev692006-interview.admin.remove_option'),
                        onclick: () => field.options.splice(optionIndex, 1),
                      },
                      m('i.fas.fa-trash')
                    ),
                  ])
                )
              ),
              m(
                'button.Button.InterviewOptionEditor-add',
                {
                  type: 'button',
                  onclick: () => field.options.push(''),
                },
                [m('i.fas.fa-plus'), ` ${app.translator.trans('dev692006-interview.admin.add_option')}`]
              ),
            ])
          : null,
      ]
    );
  }

  checkbox(label: any, checked: boolean, onchange: (value: boolean) => void) {
    return m('label.checkbox', [
      m('input', {
        type: 'checkbox',
        checked,
        onchange: (event: InputEvent) => onchange((event.target as HTMLInputElement).checked),
      }),
      ` ${label}`,
    ]);
  }

  addField() {
    this.fields.push({
      id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      type: 'textarea',
      title: '',
      description: '',
      required: true,
      active: true,
      options: [],
    });
  }

  move(index: number, direction: number) {
    const target = index + direction;

    if (target < 0 || target >= this.fields.length) return;

    [this.fields[index], this.fields[target]] = [this.fields[target], this.fields[index]];
  }

  save() {
    this.fields.forEach((field) => {
      field.options = Array.from(new Set(field.options.map((option) => option.trim()).filter(Boolean)));
    });

    const invalid = this.fields.some((field) => !field.title.trim() || (field.type !== 'textarea' && field.options.length === 0));

    if (invalid) {
      app.alerts.show({ type: 'error' }, app.translator.trans('dev692006-interview.admin.validation_error'));
      return;
    }

    this.loading = true;

    saveSettings({
      'dev692006-interview.fields': JSON.stringify(this.fields),
    })
      .then(() => {
        app.data.settings['dev692006-interview.fields'] = JSON.stringify(this.fields);
        app.alerts.show({ type: 'success' }, app.translator.trans('dev692006-interview.admin.saved'));
      })
      .finally(() => {
        this.loading = false;
        m.redraw();
      });
  }
}
