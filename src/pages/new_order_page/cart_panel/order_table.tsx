import { useEffect } from 'react';
import { useWatch } from 'react-hook-form';
import useGet from '@/hooks/useGet';
import type FormComponentProps from '@/types/form_component_props';
import type Table from '@/types/table';
import Button from '@/ui/button';
import Input from '@/ui/input';
import Select from '@/ui/select';
import Skeleton from '@/ui/skeleton';
import fieldError from '@/utils/field_error';

export default function OrderTable({ control, register, setValue, errors, editing }: FormComponentProps & { editing: boolean }) {
  const { data, loading, error, get } = useGet<Table[]>('/tables');
  const tables = (data ?? []).filter(table => !table.archived);
  const [id, name] = useWatch({ control, name: ['tableId', 'tableName'] });
  const first = tables[0]?._id;
  useEffect(() => {
    if (!editing && first && id === undefined && !name) setValue('tableId', first);
  }, [editing, first, id, name, setValue]);
  if (loading && !data) return <Skeleton className="h-12 w-full rounded-control" />;
  const manual = id === '' || (!id && !!name) || !tables.length;
  return (
    <>
      {error && <Button variant="outline" onPress={() => get()}>Retry loading tables</Button>}
      {tables.length > 0 && (
        <Select label="Table" required value={manual ? 'typed' : id}
          options={[...tables.map(table => ({ value: table._id, label: [table.name, table.section, table.seats && table.seats + ' seats'].filter(Boolean).join(' · ') })), { value: 'typed', label: 'Enter table name' }]}
          onChange={value => {
            setValue('tableId', value === 'typed' ? '' : value, { shouldDirty: true });
            setValue('tableName', '', { shouldValidate: true });
          }}
          error={manual ? undefined : fieldError(errors, 'tableId')} />
      )}
      {manual && <Input label="Table name" placeholder="e.g. 4" required {...register('tableName')} error={fieldError(errors, 'tableName')} />}
    </>
  );
}
