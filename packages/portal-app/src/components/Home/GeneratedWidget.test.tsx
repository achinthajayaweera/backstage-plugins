import { render, screen } from '@testing-library/react';
import { deploymentSpecs } from '@openchoreo/genui-core';
import { GeneratedWidgetContent } from './GeneratedWidget';

// The real charts need a browser to measure. Stub them so these tests check
// which component is drawn and with what, not how it looks.
jest.mock('@openchoreo/backstage-design-system', () => {
  const stub = (name: string) => (props: any) =>
    <div data-testid={name}>{JSON.stringify(props)}</div>;
  return {
    BarChart: stub('bar'),
    PieChart: stub('pie'),
    LineChart: stub('line'),
    MetricCard: stub('metric'),
  };
});

describe('GeneratedWidgetContent', () => {
  it('draws deployments per environment when no preset is saved yet', async () => {
    render(<GeneratedWidgetContent />);
    expect(await screen.findByTestId('bar')).toBeInTheDocument();
  });

  it('draws the chosen preset', async () => {
    render(<GeneratedWidgetContent preset="activeCount" />);
    const metric = await screen.findByTestId('metric');
    expect(JSON.parse(metric.textContent ?? '{}').value).toBe(8);
  });

  it('falls back to the first preset for an unknown value', async () => {
    render(<GeneratedWidgetContent preset="nope" />);
    expect(await screen.findByTestId('bar')).toBeInTheDocument();
  });

  it('renders a supplied specification instead of the preset', async () => {
    render(
      <GeneratedWidgetContent
        preset="byEnvironment"
        spec={deploymentSpecs.byStatus}
      />,
    );

    expect(await screen.findByTestId('pie')).toBeInTheDocument();
    expect(screen.queryByTestId('bar')).not.toBeInTheDocument();
  });

  it('shows an explanation for an invalid supplied specification', async () => {
    render(
      <GeneratedWidgetContent
        preset="byEnvironment"
        spec={{ version: 1 }}
      />,
    );

    expect(
      await screen.findByText(/saved widget is not in a format/i),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('bar')).not.toBeInTheDocument();
  });

  it('does not fall back when the supplied spec is null', async () => {
    render(<GeneratedWidgetContent spec={null} />);

    expect(
      await screen.findByText(/saved widget is not in a format/i),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('bar')).not.toBeInTheDocument();
  });

  it('says that the data is sample data', async () => {
    render(<GeneratedWidgetContent />);
    await screen.findByTestId('bar');
    expect(screen.getByText('Sample data (preview)')).toBeInTheDocument();
  });
});
