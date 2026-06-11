import {filter} from '../utils/tpl';
import {RendererEvent} from '../utils/renderer-event';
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

    if (!content) {
      throw new Error(
        '[copy] action args.content is empty or rendered to empty'
      );
    }

    event.context.env.copy(content, {
      format: action.args?.copyFormat
    });
  }
}

registerAction('copy', new CopyAction());
