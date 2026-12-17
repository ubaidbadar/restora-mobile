import { z } from 'zod';
import { useWatch } from 'react-hook-form';
import FormSheet from '@/components/form_sheet';
import DateRangeBar from '@/components/date_range_bar';
import type FormComponentProps from '@/types/form_component_props';
import Chips from '@/ui/chips';
import Tabs from '@/ui/tabs';
import Button from '@/ui/button';
import IconButton from '@/ui/icon_button';
import dayPresets from '@/utils/day_presets';

const schema = z.object({ days: z.string(), from: z.string(), to: z.string(), scope: z.enum(['branch', 'all']) });
type Dates = { from: string; to: string; scope: string };

function Fields({ control, register, setValue, allowedAll }: FormComponentProps & { allowedAll: boolean }) {
  const [days, from, to] = useWatch({ control, name: ['days', 'from', 'to'] });
  return (
    <>
      {allowedAll && <Tabs {...register('scope')} options={[{ value: 'branch', label: 'This branch' }, { value: 'all', label: 'All branches' }]} />}
      <Chips wrap {...register('days')} options={[...dayPresets(), { value: 'pick', label: 'Pick days' }]} />
      {days === 'pick' && <DateRangeBar from={from} to={to} onChange={(start, end) => {
        setValue('from', start);
        setValue('to', end);
      }} />}
      <Button variant="ghost" onPress={() => {
        setValue('days', 'today');
        setValue('scope', 'branch');
        setValue('from', dayPresets()[0].from);
        setValue('to', dayPresets()[0].to);
      }}>Reset filters</Button>
    </>
  );
}

export default function DashboardFilter({ from, to, scope, allowedAll, apply }: Dates & { allowedAll: boolean; apply: (dates: Dates) => void }) {
  const days = dayPresets().find(item => item.from === from && item.to === to)?.value ?? 'pick';
  const count = Number(days !== 'today') + Number(allowedAll && scope === 'all');
  return (
    <FormSheet title="Show numbers for" schema={schema} defaultValues={{ days, from, to, scope }} submitLabel="Show numbers"
      fields={props => <Fields {...props} allowedAll={allowedAll} />}
      onSave={values => {
        const range = dayPresets().find(item => item.value === values.days) ?? values;
        apply({ from: range.from, to: range.to, scope: allowedAll ? values.scope : 'branch' });
      }}
      component={({ open }) => (
        <IconButton
          testID="dashboard-filter"
          icon="options-outline"
          variant={count ? 'primary' : 'soft'}
          selected={count > 0}
          label={count ? `Filter dashboard, ${count} active` : 'Filter dashboard'}
          onPress={open}
        />
      )}
    />
  );
}
