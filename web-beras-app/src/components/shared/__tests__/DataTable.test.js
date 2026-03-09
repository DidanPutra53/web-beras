import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import DataTable from '../DataTable';

// Mock komponen UI dari radix/shadcn untuk mempermudah tes
jest.mock('../../ui/table', () => ({
    Table: ({ children }) => <table>{children}</table>,
    TableHeader: ({ children }) => <thead>{children}</thead>,
    TableBody: ({ children }) => <tbody>{children}</tbody>,
    TableRow: ({ children }) => <tr>{children}</tr>,
    TableHead: ({ children, onClick }) => <th onClick={onClick}>{children}</th>,
    TableCell: ({ children }) => <td>{children}</td>,
}));

jest.mock('../../ui/input', () => ({
    Input: (props) => <input data-testid="mock-input" {...props} />
}));

const mockColumns = [
    { accessorKey: 'id', header: 'ID' },
    { accessorKey: 'name', header: 'Name' },
];

const mockData = [
    { id: 1, name: 'Beras Premium' },
    { id: 2, name: 'Beras Medium' },
];

describe('DataTable Component', () => {
    it('renders table headers and data correctly', () => {
        render(
            <DataTable
                columns={mockColumns}
                data={mockData}
                filterColumn="name"
            />
        );

        // Assert headers
        expect(screen.getByText('ID')).toBeInTheDocument();
        expect(screen.getByText('Name')).toBeInTheDocument();

        // Assert data rows
        expect(screen.getByText('Beras Premium')).toBeInTheDocument();
        expect(screen.getByText('Beras Medium')).toBeInTheDocument();
    });

    it('renders empty state when no data provided', () => {
        render(
            <DataTable
                columns={mockColumns}
                data={[]}
                filterColumn="name"
            />
        );

        expect(screen.getByText(/Tidak ada data yang ditemukan/i)).toBeInTheDocument();
    });
});
