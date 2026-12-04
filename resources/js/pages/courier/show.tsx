import { Head, Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { edit as courierEdit, index as courierIndex } from '@/routes/courier';

type CourierDetail = {
    ulid: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    level: number;
    is_active: boolean;
    created_at: string | null;
};

type LevelOption = {
    value: number;
    label: string;
};

type CourierShowProps = {
    courier: CourierDetail;
    levels: LevelOption[];
};

export default function CourierShow({ courier, levels }: CourierShowProps) {
    const levelLabel =
        levels.find((levelOption) => levelOption.value === courier.level)
            ?.label ?? `Level ${courier.level}`;

    return (
        <>
            <Head title={courier.name} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-semibold">
                            {courier.name}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Courier detail.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={courierIndex.url()}>Back</Link>
                        </Button>
                        <Button asChild>
                            <Link href={courierEdit.url(courier)}>
                                <Pencil />
                                Edit
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2">
                    <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{courier.email}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{courier.phone}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Address</p>
                        <p className="font-medium">{courier.address}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Level</p>
                        <p className="font-medium">{levelLabel}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <Badge
                            variant={
                                courier.is_active ? 'default' : 'secondary'
                            }
                        >
                            {courier.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Created</p>
                        <p className="font-medium">
                            {courier.created_at ?? '-'}
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

CourierShow.layout = {
    breadcrumbs: [
        {
            title: 'Courier',
            href: courierIndex(),
        },
    ],
};
