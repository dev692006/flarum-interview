import app from 'flarum/admin/app';
import InterviewPage from './InterviewPage';

app.initializers.add('dev692006-interview', () => {
  app.extensionData
    .for('dev692006-interview')
    .registerPage(InterviewPage)
    .registerPermission(
      {
        icon: 'fas fa-clipboard-check',
        label: app.translator.trans('dev692006-interview.admin.permission.review'),
        permission: 'dev692006-interview.review',
      },
      'moderate'
    );
});
