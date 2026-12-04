import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    deleteMethod as deleteCourierRoute,
    edit as courierEdit,
    index as courierIndex,
    show as courierShow,
    store,
} from '@/routes/courier';

type CourierRow = {
    id: number;
    ulid: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    level: number;
    is_active: boolean;
    created_at: string | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedCouriers = {
    data: CourierRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
};

type LevelOption = {
    value: number;
    label: string;
};

type CourierIndexProps = {
    search: {
        search?: string;
    };
    order_by: string;
    order_direction: 'asc' | 'desc';
    paginate: PaginatedCouriers;
    levels: LevelOption[];
};

type CourierFormData = {
    name: string;
    email: string;
    phone: string;
    address: string;
    level: number;
    is_active: boolean;
};

const emptyCourierForm: CourierFormData = {
    name: '',
    email: '',
    phone: '',
    address: '',
    level: 1,
    is_active: true,
};

const sortableColumns: Array<{ key: string; label: string }> = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'level', label: 'Level' },
    { key: 'is_active', label: 'Status' },
];

export default function CourierIndex({
    search,
    order_by,
    order_direction,
    paginate,
    levels,
}: CourierIndexProps) {
    const [searchTerm, setSearchTerm] = useState(search.search ?? '');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [courierToDelete, setCourierToDelete] = useState<CourierRow | null>(
        null,
    );

    const form = useForm<CourierFormData>({ ...emptyCourierForm });

    function formatLevel(level: number): string {
        return (
            levels.find((levelOption) => levelOption.value === level)?.label ??
            `Level ${level}`
        );
    }

    function submitSearch(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        router.get(
            courierIndex.url(),
            {
                search: searchTerm,
                order_by,
                order_direction,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function sortBy(column: string): void {
        const nextDirection =
            order_by === column && order_direction === 'asc' ? 'desc' : 'asc';

        router.get(
            courierIndex.url(),
            {
                search: searchTerm,
                order_by: column,
                order_direction: nextDirection,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function openCreateDialog(): void {
        form.setData({ ...emptyCourierForm });
        form.clearErrors();
        setIsFormOpen(true);
    }

    function closeFormDialog(): void {
        setIsFormOpen(false);
        form.setData({ ...emptyCourierForm });
        form.clearErrors();
    }

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        form.post(store.url(), {
            preserveScroll: true,
            onSuccess: () => closeFormDialog(),
        });
    }

    function deleteCourier(): void {
        if (courierToDelete === null) {
            return;
        }

        router.post(
            deleteCourierRoute.url(courierToDelete),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setCourierToDelete(null),
            },
        );
    }

    return (
        <>
            <Head title="Courier" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-semibold">Courier</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage courier data.
                        </p>
                    </div>

                    <Button onClick={openCreateDialog}>
                        <Plus />
                        Add courier
                    </Button>
                </div>

                <form
                    onSubmit={submitSearch}
                    className="flex w-full max-w-md gap-2"
                >
                    <Input
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        placeholder="Search name, email, phone, or level"
                    />
                    <Button type="submit" variant="outline">
                        <Search />
                        Search
                    </Button>
                </form>

                <div className="overflow-hidden rounded-xl border">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    {sortableColumns.map((sortableColumn) => {
                                        const isActive =
                                            order_by === sortableColumn.key;
                                        const nextDirection =
                                            isActive &&
                                            order_direction === 'asc'
                                                ? 'desc'
                                                : 'asc';

                                        return (
                                            <th
                                                key={sortableColumn.key}
                                                className="px-4 py-3 font-medium"
                                                aria-sort={
                                                    isActive
                                                        ? order_direction ===
                                                          'asc'
                                                            ? 'ascending'
                                                            : 'descending'
                                                        : 'none'
                                                }
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        sortBy(
                                                            sortableColumn.key,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 hover:text-foreground"
                                                    title={`Sort by ${sortableColumn.label} ${nextDirection}`}
                                                >
                                                    {sortableColumn.label}
                                                    {isActive ? (
                                                        order_direction ===
                                                        'asc' ? (
                                                            <ArrowUp className="size-3" />
                                                        ) : (
                                                            <ArrowDown className="size-3" />
                                                        )
                                                    ) : (
                                                        <ArrowUpDown className="size-3 opacity-40" />
                                                    )}
                                                </button>
                                            </th>
                                        );
                                    })}
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginate.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-muted-foreground"
                                        >
                                            No couriers found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginate.data.map((courier) => (
                                        <tr
                                            key={courier.ulid}
                                            className="border-t"
                                        >
                                            <td className="px-4 py-3">
                                                <Link
                                                    href={courierShow.url(
                                                        courier,
                                                    )}
                                                    className="font-medium hover:underline"
                                                >
                                                    {courier.name}
                                                </Link>
                                                <div className="text-xs text-muted-foreground">
                                                    {courier.address}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {courier.email}
                                            </td>
                                            <td className="px-4 py-3">
                                                {courier.phone}
                                            </td>
                                            <td className="px-4 py-3">
                                                {formatLevel(courier.level)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant={
                                                        courier.is_active
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {courier.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        asChild
                                                        variant="ghost"
                                                        size="icon"
                                                    >
                                                        <Link
                                                            href={courierEdit.url(
                                                                courier,
                                                            )}
                                                            aria-label={`Edit ${courier.name}`}
                                                        >
                                                            <Pencil />
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Delete ${courier.name}`}
                                                        onClick={() =>
                                                            setCourierToDelete(
                                                                courier,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        Showing {paginate.from ?? 0} to {paginate.to ?? 0} of{' '}
                        {paginate.total} couriers
                    </p>

                    <div className="flex flex-wrap gap-1">
                        {paginate.links.map((link) => (
                            <Button
                                key={`${link.label}-${link.url ?? 'empty'}`}
                                type="button"
                                size="sm"
                                variant={link.active ? 'default' : 'outline'}
                                disabled={link.url === null}
                                onClick={() => {
                                    if (link.url !== null) {
                                        router.get(
                                            link.url,
                                            {},
                                            {
                                                preserveState: true,
                                                preserveScroll: true,
                                            },
                                        );
                                    }
                                }}
                            >
                                <span
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            </Button>
                        ))}
                    </div>
                </div>
            </div>

            <Dialog
                open={isFormOpen}
                onOpenChange={(open) => {
                    if (open) {
                        setIsFormOpen(true);

                        return;
                    }

                    closeFormDialog();
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add courier</DialogTitle>
                        <DialogDescription>
                            Create a new courier.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="courier-name">Name</Label>
                            <Input
                                id="courier-name"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                autoComplete="name"
                                required
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="courier-email">Email</Label>
                            <Input
                                id="courier-email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                autoComplete="email"
                                required
                            />
                            <InputError message={form.errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="courier-phone">Phone</Label>
                            <Input
                                id="courier-phone"
                                value={form.data.phone}
                                onChange={(event) =>
                                    form.setData('phone', event.target.value)
                                }
                                autoComplete="tel"
                                required
                            />
                            <InputError message={form.errors.phone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="courier-address">Address</Label>
                            <Input
                                id="courier-address"
                                value={form.data.address}
                                onChange={(event) =>
                                    form.setData('address', event.target.value)
                                }
                                autoComplete="street-address"
                                required
                            />
                            <InputError message={form.errors.address} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="courier-level">Level</Label>
                            <select
                                id="courier-level"
                                value={form.data.level}
                                onChange={(event) =>
                                    form.setData(
                                        'level',
                                        Number(event.target.value),
                                    )
                                }
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                required
                            >
                                {levels.map((levelOption) => (
                                    <option
                                        key={levelOption.value}
                                        value={levelOption.value}
                                    >
                                        {levelOption.label}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.level} />
                        </div>

                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="courier-is-active"
                                checked={form.data.is_active}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            <Label htmlFor="courier-is-active">Active</Label>
                            <InputError message={form.errors.is_active} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={closeFormDialog}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Create
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={courierToDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setCourierToDelete(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete courier</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete{' '}
                            {courierToDelete?.name}? This action cannot be
                            undone.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setCourierToDelete(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={deleteCourier}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

CourierIndex.layout = {
    breadcrumbs: [
        {
            title: 'Courier',
            href: courierIndex(),
        },
    ],
};
