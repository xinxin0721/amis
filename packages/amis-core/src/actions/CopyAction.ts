import {RendererEvent} from '../utils/renderer-event';
import {filter} from '../utils/tpl';
import {
  RendererAction,
  ListenerAction,
  ListenerContext,
  registerAction
} from './Action';

export interface ICopyAction extends ListenerAction {
  actionType: 'copy';
  args: {
    content: string;
    copyFormat?: string;
    [propName: string]: any;
  };
}

/**
 * 复制动作
 *
 * @export
 * @class CopyAction
 * @implements {Action}
 */
export class CopyAction implements RendererAction {
  async run(
    action: ICopyAction,
    renderer: ListenerContext,
    event: RendererEvent<any>
  ) {
    if (!event.context.env?.copy) {
      throw new Error('env.copy is required!');
    }

    const content = filter(action.args?.content, event.data, '| raw');

    if (content == null || content === '') {
      throw new Error(
        'CopyAction: content is empty, please check the args.content configuration'
      );
    }

    event.context.env.copy(content, {
      format: action.args?.copyFormat
    });
  }
}

registerAction('copy', new CopyAction());
