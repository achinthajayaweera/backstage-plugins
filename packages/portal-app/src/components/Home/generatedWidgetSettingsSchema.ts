import type { RJSFSchema } from '@rjsf/utils';

export const generatedWidgetSettingsSchema: RJSFSchema = {
  title: 'Generated widget',
  type: 'object',
  properties: {
    title: { type: 'string', title: 'Title' },
    preset: {
      type: 'string',
      title: 'Widget',
      default: 'byEnvironment',
      oneOf: [
        { const: 'byEnvironment', title: 'Deployments per environment' },
        { const: 'activeCount', title: 'Active deployments' },
        { const: 'perDay', title: 'Deployments per day' },
        { const: 'byStatus', title: 'Deployments by status' },
      ],
    },
  },
};
