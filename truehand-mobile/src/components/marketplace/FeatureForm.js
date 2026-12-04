import React, { useRef, useState } from 'react';
import { View, Image, Switch, FlatList } from 'react-native';
import { Text, TouchableOpacity, Button, SearchField, Field, Notice, useAccessibility } from '../ui';
import Icon from '../ui/Icon';
import Sheet from '../ui/Sheet';
import { colors, typography } from '../../theme/theme';
import { choosePhotograph } from '../../services/photographs';
import { formValues, formFields, pagedChoiceSource, payload } from '../../../../shared/feature-contract';
import api from '../../services/api';

export function ChoicePages({ source, info, onPage }) {
  if (!source || !pagedChoiceSource(source) || !info || info.totalPages <= 1) return null;
  return <View style={{ gap: 8 }}>
    <Text style={[typography.labelSm, { textAlign: 'center', color: colors.outline }]}>Choices {info.number + 1} of {info.totalPages}</Text>
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Button style={{ flex: 1 }} variant="secondary" disabled={info.number === 0} onPress={() => onPage(info.number - 1)}>Previous choices</Button>
      <Button style={{ flex: 1 }} variant="secondary" disabled={info.number + 1 >= info.totalPages} onPress={() => onPage(info.number + 1)}>Next choices</Button>
    </View>
  </View>;
}
export function Choice({ label, value, options = [], onChange, labelKey = 'name', valueKey = 'id', disabled, error, optional }) {
  const { highContrast } = useAccessibility();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const trigger = useRef(null);
  const chosen = options.find((option) => String(option.value ?? option[valueKey]) === String(value));
  return <>
    <TouchableOpacity ref={trigger} accessibilityLabel={label} accessibilityHint="Opens a searchable list of choices" disabled={disabled}
      style={{ padding: 14, borderRadius: 12, backgroundColor: '#fff', borderWidth: highContrast ? 2 : 1, borderColor: error ? colors.error : highContrast ? colors.charcoal : colors['outline-variant'], flexDirection: 'row', alignItems: 'center', gap: 12 }}
      onPress={() => { setFilter(''); setOpen(true); }}>
      <Text style={{ flex: 1 }}>{chosen?.label ?? chosen?.[labelKey] ?? (value ? 'Selected record ' + value : 'Choose ' + label.toLowerCase())}</Text>
      <Icon name="chevron-expand" size={18} color={colors.outline} />
    </TouchableOpacity>
    {!!error && <Text accessibilityRole="alert" style={[typography.labelSm, { color: colors.error }]}>{error}</Text>}
    <Sheet visible={open} title={label} onClose={() => setOpen(false)} returnFocusRef={trigger}>
      <View style={{ flexShrink: 1, paddingHorizontal: 20, gap: 12 }}>
        <SearchField accessibilityLabel={'Search ' + label.toLowerCase()} value={filter} onChangeText={setFilter} />
        <FlatList style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" nestedScrollEnabled
          data={options.filter((option) => String(option.label ?? option[labelKey] ?? '').toLowerCase().includes(filter.toLowerCase()))}
          keyExtractor={(option) => String(option.value ?? option[valueKey])}
          renderItem={({ item }) => {
            const selected = String(item.value ?? item[valueKey]) === String(value);
            return <TouchableOpacity accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => { onChange(item.value ?? item[valueKey]); setOpen(false); }}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 15, gap: 12, borderBottomWidth: 0.5, borderBottomColor: colors.separator }}>
              <Text style={{ flex: 1, fontWeight: selected ? '600' : '400' }}>{item.label ?? item[labelKey]}</Text>
              <Icon name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? colors.primary : colors.outline} />
            </TouchableOpacity>;
          }}
          ListEmptyComponent={<Text style={{ padding: 24, color: colors.outline }}>No choices found. Try another search.</Text>} />
        {optional && value !== undefined && value !== '' && <Button variant="plain" onPress={() => { onChange(''); setOpen(false); }}>Clear selection</Button>}
      </View>
    </Sheet>
  </>;
}
function validate(field, value) {
  try {
    payload({ fields: [field] }, { [field.key]: value }, {});
    if (field.optional && (value === '' || value == null)) return '';
    if (['url', 'image'].includes(field.type) && value && !/^https?:\/\/\S+$/i.test(value)) return 'Enter a complete http or https URL.';
    if (['date', 'datetime'].includes(field.type) && value && Number.isNaN(Date.parse(value))) return field.type === 'date' ? 'Use a date such as 2026-10-23.' : 'Use a date and time such as 2026-10-23T10:00.';
    return '';
  } catch (failure) { return failure.message; }
}
export default function Form({ definition, options = {}, choiceInfo = {}, onChoicePage, busy, onSubmit, initialValues, hideTitle = false }) {
  const activeDefinition = { ...definition, fields: formFields(definition, initialValues) };
  const [values, setValues] = useState(() => formValues(definition, initialValues));
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState('');
  const [uploadError, setUploadError] = useState('');
  const inputs = useRef({});
  const submitLock = useRef(false);
  const update = (field, value) => {
    setValues((current) => ({ ...current, [field.key]: value }));
    if (errors[field.key]) setErrors((current) => ({ ...current, [field.key]: validate(field, value) }));
  };
  async function upload(field, camera) {
    setUploading(field.key); setUploadError('');
    try {
      const file = await choosePhotograph(camera); if (!file) return;
      const body = new FormData(); body.append('file', file);
      const { data } = await api.post('/media/upload', body, { headers: { 'Content-Type': 'multipart/form-data' } });
      update(field, data.url);
    } catch (failure) { setUploadError(failure.response?.data?.error || failure.message || 'Unable to upload this photograph.'); }
    finally { setUploading(''); }
  }
  async function submit() {
    if (busy || uploading || submitLock.current) return;
    const next = Object.fromEntries(activeDefinition.fields.map((field) => [field.key, validate(field, values[field.key])]).filter(([, error]) => error));
    setErrors(next);
    if (Object.keys(next).length) { inputs.current[Object.keys(next)[0]]?.focus?.(); return; }
    submitLock.current = true;
    try { await onSubmit(activeDefinition, values, () => { setValues({}); setErrors({}); }); }
    finally { submitLock.current = false; }
  }
  return <View style={{ gap: 18 }}>
    {!hideTitle && <Text accessibilityRole="header" style={typography.headlineMd}>{definition.title || definition.label}</Text>}
    {activeDefinition.fields.map((field) => <View key={field.key} style={{ gap: 8 }}>
      {['select', 'boolean', 'image'].includes(field.type) && <Text style={typography.labelMd}>{field.label}{field.optional ? ' (optional)' : ''}</Text>}
      {field.type === 'select' ? <Choice label={field.label} value={values[field.key]} options={field.options || options[field.source] || []}
        labelKey={field.optionLabel} valueKey={field.optionValue} optional={field.optional} disabled={busy} error={errors[field.key]} onChange={(value) => update(field, value)} /> :
        field.type === 'boolean' ? <Switch accessibilityLabel={field.label} disabled={busy} trackColor={{ true: colors.primary }} value={!!values[field.key]} onValueChange={(value) => update(field, value)} /> :
        field.type === 'image' ? <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}><Button variant="secondary" icon="image-outline" busy={uploading === field.key} disabled={!!uploading || busy} onPress={() => upload(field, false)}>Choose photograph</Button>
            <Button variant="plain" icon="camera-outline" disabled={!!uploading || busy} onPress={() => upload(field, true)}>Camera</Button></View>
          {!!values[field.key] && <Image source={{ uri: values[field.key] }} accessibilityLabel={field.label + ' preview'} style={{ width: '100%', height: 180, borderRadius: 14, backgroundColor: '#EAECE6' }} resizeMode="contain" />}
          {!!errors[field.key] && <Notice error>{errors[field.key]}</Notice>}
        </View> : <Field ref={(ref) => { inputs.current[field.key] = ref; }} label={field.label + (field.optional ? ' (optional)' : '')}
          accessibilityLabel={field.label} error={errors[field.key]} editable={!busy} multiline={field.type === 'multiline'}
          hint={field.type === 'date' ? 'YYYY-MM-DD' : field.type === 'datetime' ? 'YYYY-MM-DDTHH:mm, in UTC' : undefined}
          placeholder={field.type === 'url' ? 'https://' : undefined} maxLength={field.maxLength || 10000} autoCapitalize={field.type === 'url' ? 'none' : 'sentences'}
          autoCorrect={!['url', 'date', 'datetime'].includes(field.type)} keyboardType={field.type === 'integer' ? 'number-pad' : ['money', 'number'].includes(field.type) ? 'decimal-pad' : field.type === 'url' ? 'url' : 'default'}
          value={String(values[field.key] ?? '')} onChangeText={(value) => update(field, value)}
          onBlur={() => setErrors((current) => ({ ...current, [field.key]: validate(field, values[field.key]) }))} />}
      {field.source && <ChoicePages source={field.source} info={choiceInfo[field.source]} onPage={(next) => onChoicePage?.(field.source, next)} />}
    </View>)}
    <Notice error>{uploadError}</Notice>
    <Button busy={busy || !!uploading} onPress={submit}>{definition.title || definition.label || 'Save'}</Button>
  </View>;
}
