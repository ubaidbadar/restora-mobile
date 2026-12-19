import { useWatch } from 'react-hook-form';
import useGet from '@/hooks/useGet';
import type FormComponentProps from '@/types/form_component_props';
import type Table from '@/types/table';
import Button from '@/ui/button';
import Input from '@/ui/input';
import Select from '@/ui/select';
import Skeleton from '@/ui/skeleton';
import fieldError from '@/utils/field_error';

// A table is optional, as on the web: a dine-in order can be placed with no table, so none is picked for the cashier.
export default function OrderTable({ control, register, setValue, errors }: FormComponentProps & { editing: boolean }) {
  const { data, loading, error, get } = useGet<Table[]>('/tables');
  const tables = (data ?? []).filter(table => !table.archived);
  const [id, name] = useWatch({ control, name: ['tableId', 'tableName'] });
  if (loading && !data) return <Skeleton className="h-12 w-full rounded-control" />;
  const manual = id === '' || (!id && !!name) || !tables.length;
  return (
    <>
      {error && <Button variant="outline" onPress={() => get()}>Retry loading tables</Button>}
      {tables.length > 0 && (
        <Select label="Table (optional)" value={manual ? 'typed' : (id ?? 'none')}
          options={[{ value: 'none', label: 'No table' }, ...tables.map(table => ({ value: table._id, label: [table.name, table.section, table.seats && table.seats + ' seats'].filter(Boolean).join(' · ') })), { value: 'typed', label: 'Enter table name' }]}
          onChange={value => {
            setValue('tableId', value === 'typed' ? '' : value === 'none' ? undefined : value, { shouldDirty: true });
            setValue('tableName', '', { shouldValidate: true });
          }}
          error={manual ? undefined : fieldError(errors, 'tableId')} />
      )}
      {manual && <Input label="Table name (optional)" placeholder="e.g. 4" {...register('tableName')} error={fieldError(errors, 'tableName')} />}
    </>
  );
}
