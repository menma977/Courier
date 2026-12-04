import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as courierIndex, update } from '@/routes/courier';

type CourierDetail = {
    ulid: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    level: number;
    is_active: boolean;
};

type LevelOption = {
    value: number;
    label: string;
};

type CourierEditProps = {
    courier: CourierDetail;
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

export default function CourierEdit({ courier, levels }: CourierEditProps) {
    const form = useForm<CourierFormData>({
        name: courier.name,
        email: courier.email,
        phone: courier.phone,
        address: courier.address,
        level: courier.level,
        is_active: courier.is_active,
    });

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        form.put(update.url(courier), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={`Edit ${courier.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-xl font-semibold">Edit courier</h1>
                    <p className="text-sm text-muted-foreground">
                        Update courier data.
                    </p>
                </div>

                <form
                    onSubmit={submitForm}
                    className="max-w-xl space-y-4 rounded-xl border p-4"
                >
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

                    <div className="flex gap-2">
                        <Button type="submit" disabled={form.processing}>
                            Save
                        </Button>
                        <Button type="button" variant="outline" asChild>
                            <Link href={courierIndex.url()}>Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

CourierEdit.layout = {
    breadcrumbs: [
        {
            title: 'Courier',
            href: courierIndex(),
        },
    ],
};
