import userEvent from '@testing-library/user-event';
import { Counter } from './Counter';
import { render, screen } from '@testing-library/react';

test('increment counter by click', async () => {
    const user = userEvent.setup();
    render(<Counter />);
    await user.click(screen.getByRole('button', {name: 'Plus'}));
    expect(screen.getByText('Счетчик: 1')).toBeInTheDocument();
})