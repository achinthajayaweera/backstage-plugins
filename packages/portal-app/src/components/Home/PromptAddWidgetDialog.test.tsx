import { deploymentSpecs } from '@openchoreo/genui-core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PromptAddWidgetDialog } from './PromptAddWidgetDialog';

jest.mock('./GeneratedWidget', () => ({
  GeneratedWidgetContent: () => <div>Sample widget preview</div>,
}));

const widgets = [
  { name: 'OpenChoreoGeneratedWidget', title: 'Generated widget (preview)' },
  { name: 'OpenChoreoQuickActions', title: 'Quick Actions' },
];

const setup = () => {
  const handleAdd = jest.fn();
  render(
    <PromptAddWidgetDialog
      open
      onClose={jest.fn()}
      widgets={widgets}
      previews={{}}
      handleAdd={handleAdd}
    />,
  );
  return handleAdd;
};

describe('PromptAddWidgetDialog', () => {
  it('previews a spec without immediately adding a widget', async () => {
    const handleAdd = setup();

    await userEvent.type(
      screen.getByLabelText('Describe the widget you want'),
      'deployments by status as a pie chart{enter}',
    );

    expect(
      screen.getByText('Preview: Deployments by status'),
    ).toBeInTheDocument();
    expect(handleAdd).not.toHaveBeenCalled();
  });

  it('adds the exact previewed specification when confirmed', async () => {
    const handleAdd = setup();

    await userEvent.type(
      screen.getByLabelText('Describe the widget you want'),
      'deployments by status as a pie chart{enter}',
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Add to dashboard',
      }),
    );

    expect(handleAdd).toHaveBeenCalledWith(widgets[0], {
      spec: deploymentSpecs.byStatus,
      title: deploymentSpecs.byStatus.title,
    });
  });

  it('discards a preview without adding a widget', async () => {
    const handleAdd = setup();

    await userEvent.type(
      screen.getByLabelText('Describe the widget you want'),
      'deployments by status as a pie chart{enter}',
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Cancel preview',
      }),
    );

    expect(screen.queryByText('Preview: Deployments by status')).toBeNull();
    expect(handleAdd).not.toHaveBeenCalled();
  });

  it('explains when the prompt cannot be built', async () => {
    const handleAdd = setup();
    await userEvent.type(
      screen.getByLabelText('Describe the widget you want'),
      'show me the weather{enter}',
    );
    expect(handleAdd).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent("can't build that");
  });

  it('adds a listed widget without settings', async () => {
    const handleAdd = setup();
    await userEvent.click(
      screen.getAllByRole('button', { name: /Quick Actions/ })[0],
    );
    expect(handleAdd).toHaveBeenCalledWith(widgets[1]);
  });

  it('filters the list with the search box', async () => {
    setup();
    await userEvent.type(screen.getByLabelText('Search widgets'), 'quick');
    expect(screen.queryByText('Generated widget (preview)')).toBeNull();
    expect(screen.getAllByText('Quick Actions').length).toBeGreaterThan(0);
  });

  it('does not list the generated widget as a card', () => {
    setup();
    expect(screen.queryByText('Generated widget (preview)')).toBeNull();
  });
});
