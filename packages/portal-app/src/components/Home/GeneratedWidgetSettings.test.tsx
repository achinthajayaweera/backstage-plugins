import { generatedWidgetSettingsSchema } from './generatedWidgetSettingsSchema';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { withTheme } from '@rjsf/core';
import { Theme as MuiTheme } from '@rjsf/material-ui';
import validator from '@rjsf/validator-ajv8';
import { deploymentSpecs } from '@openchoreo/genui-core';

const Form = withTheme(MuiTheme);

describe('Generated widget settings persistence', () => {
  it('preserves the complete specification when editing the title', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    const spec = deploymentSpecs.byStatus;

    const initialSettings = {
      title: 'Deployments by status',
      preset: 'byStatus',
      spec,
    };

    const schema = generatedWidgetSettingsSchema;

    render(
      <Form
        schema={schema}
        validator={validator}
        formData={initialSettings}
        noHtml5Validate
        showErrorList={false}
        onSubmit={onSubmit}
      >
        <button type="submit">Save settings</button>
      </Form>,
    );

    const titleInput = screen.getByRole('textbox', {
      name: /title/i,
    });

    await user.clear(titleInput);
    await user.type(titleInput, 'Deployment Status Test');
    await user.click(screen.getByRole('button', { name: 'Save settings' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled();
    });

    const submittedSettings = onSubmit.mock.calls[0][0].formData;

    expect(submittedSettings.title).toBe('Deployment Status Test');
    expect(submittedSettings.preset).toBe('byStatus');
    expect(submittedSettings.spec).toEqual(spec);
  });
});
