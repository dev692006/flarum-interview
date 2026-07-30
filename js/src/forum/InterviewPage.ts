import app from 'flarum/forum/app';
import Button from 'flarum/common/components/Button';
import UserPage from 'flarum/forum/components/UserPage';

declare const m: any;

interface InterviewField {
  id: string;
  title: string;
}

export default class InterviewPage extends UserPage {
  loading = false;

  oninit(vnode: any) {
    super.oninit(vnode);
    this.loadUser(m.route.param('username'));
  }

  content() {
    if (!this.user) return null;

    const status = this.user.attribute<string>('interviewStatus');
    const answers = this.user.attribute<Record<string, string | string[]>>('interviewAnswers') || {};
    const fields = (app.forum.attribute<InterviewField[]>('interviewFields') || []).filter((field) => field.title);
    const canReview = this.user.attribute<boolean>('canReviewInterview');

    return m('.InterviewReviewPage', [
      m('.InterviewReviewPage-heading', [
        m('h2', app.translator.trans('dev692006-interview.forum.review.title')),
        m(`span.InterviewStatus.InterviewStatus--${status}`, app.translator.trans(`dev692006-interview.forum.status.${status}`)),
      ]),
      fields.map((field) => {
        const answer = answers[field.id];

        return m('.InterviewAnswer', [
          m('h3', field.title),
          m('div', Array.isArray(answer) ? answer.join(', ') : answer || app.translator.trans('dev692006-interview.forum.review.no_answer')),
        ]);
      }),
      canReview
        ? m('.InterviewReviewPage-actions', [
            Button.component(
              {
                className: 'Button Button--primary',
                loading: this.loading,
                disabled: status === 'approved',
                onclick: () => this.review('approved'),
              },
              app.translator.trans('dev692006-interview.forum.review.approve')
            ),
            Button.component(
              {
                className: 'Button Button--danger',
                loading: this.loading,
                disabled: status === 'rejected',
                onclick: () => this.review('rejected'),
              },
              app.translator.trans('dev692006-interview.forum.review.reject')
            ),
          ])
        : null,
    ]);
  }

  review(status: 'approved' | 'rejected') {
    if (!this.user) return;

    this.loading = true;

    this.user
      .save({ interviewStatus: status })
      .then(() => {
        app.alerts.show({ type: 'success' }, app.translator.trans('dev692006-interview.forum.review.saved'));
      })
      .finally(() => {
        this.loading = false;
        m.redraw();
      });
  }
}
