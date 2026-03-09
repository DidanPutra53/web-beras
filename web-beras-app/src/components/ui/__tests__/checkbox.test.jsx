import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from '../checkbox';

describe('Checkbox Component', () => {
    it('renders correctly', () => {
        render(<Checkbox data-testid="test-checkbox" />);
        const checkboxItem = screen.getByTestId('test-checkbox');
        expect(checkboxItem).toBeInTheDocument();
    });

    it('can be checked and unchecked', async () => {
        const user = userEvent.setup();
        render(<Checkbox data-testid="test-checkbox" id="terms" />);

        // Checkbox is technically a button with role="checkbox" in Radix UI
        const checkboxItem = screen.getByRole('checkbox');

        // Initial state: should not be checked
        expect(checkboxItem).not.toBeChecked();

        // Click to check
        await user.click(checkboxItem);
        expect(checkboxItem).toBeChecked();

        // Click to uncheck
        await user.click(checkboxItem);
        expect(checkboxItem).not.toBeChecked();
    });
});
