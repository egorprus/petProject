import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event"
import { EmailForm } from "./Email";

test('show error if wrong email', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<EmailForm onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText('Email'), 'asdasdasd');
    await user.click(screen.getByRole('button', {name: 'Отправить'}));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
})

test('onsumbit with email', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const email = 'asdasdasd@sads.com';
    render(<EmailForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText('Email'), email);
    await user.click(screen.getByRole('button', {name: 'Отправить'}));
    expect(onSubmit).toHaveBeenCalledWith(email);
});

test('error after succes submit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const email = 'asdsa@asdsa.com';
    const wrongEmail = 'asdsadsa';
    render(<EmailForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText('Email'), wrongEmail);
    await user.click(screen.getByRole('button', {name: 'Отправить'}));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), email);
    await user.click(screen.getByRole('button', {name: 'Отправить'}));
    // getByRole throws when nothing matches; queryByRole returns null
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith(email);
})