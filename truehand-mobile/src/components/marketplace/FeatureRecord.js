import React, { memo } from 'react';
import { View, Image, Linking, StyleSheet } from 'react-native';
import { Text, Button, TouchableOpacity, Group } from '../ui';
import { StatusPill } from '../ui/Feedback';
import Icon from '../ui/Icon';
import ProductCard from '../ProductCard';
import { formatValue, canAct, valueAt } from '../../../../shared/feature-contract';
import { colors, typography } from '../../theme/theme';
import { presentationFor, readableLabel } from './presentation';

function Value({ value, format, label, onError, depth = 0 }) {
  if (format === 'link' && value) return <Button variant="secondary" icon="open-outline" onPress={() => Linking.openURL(value).catch(() => onError('Unable to open this document.'))}>Open document</Button>;
  if (format === 'image') return value ? <Image source={{ uri: value }} accessibilityLabel={label} style={styles.image} resizeMode="cover" /> : <Text style={styles.secondary}>No photograph provided</Text>;
  if (format === 'boolean') return <StatusPill value={value ? 'Yes' : 'No'} />;
  if (value && typeof value === 'object' && depth < 3) {
    const entries = Array.isArray(value) ? value.map((item, index) => [index, item]) : Object.entries(value);
    return <View style={{ gap: 12 }}>{entries.length ? entries.map(([key, item]) => <View key={key} style={styles.nested}>
      {typeof item === 'object' && item ? Object.entries(item).map(([field, content]) => <View key={field} style={{ gap: 3 }}><Text style={[typography.labelSm, styles.secondary]}>{readableLabel(field)}</Text><Value value={content} onError={onError} depth={depth + 1} /></View>) : <Text>{String(item ?? 'Not set')}</Text>}
    </View>) : <Text style={styles.secondary}>Nothing recorded yet</Text>}</View>;
  }
  return <Text selectable style={[format === 'money' && { fontWeight: '600', color: colors.primary }, format === 'date' && [typography.labelSm, styles.secondary]]}>{formatValue(value, format)}</Text>;
}
export default memo(function FeatureRecord({ row, definition, feature, setError, navigation, busy, setBusy, addToCart, setNotice, user, onAction }) {
  const { family } = presentationFor(feature);
  const titleColumn = definition.columns.find((column) => ['title', 'name', 'subject', 'businessName', 'orderNumber', 'productName', 'firstName', 'description'].includes(column.key));
  const title = titleColumn ? valueAt(row, titleColumn.key) : undefined;
  const statusColumn = definition.columns.find((column) => ['status', 'kycStatus', 'orderStatus', 'paymentStatus'].includes(column.key));
  const actions = definition.actions?.filter((action) => canAct(action, row, user)) || [];
  const product = definition.kind === 'products';
  const openDetail = () => navigation.navigate(definition.detail.mobile, { [definition.detail.param]: row[definition.detail.idField || 'id'], ...(definition.detail.feature ? { feature: definition.detail.feature } : {}) });
  const controls = <View style={{ gap: 10 }}>
    {user?.id === row.sellerId && row.hasVariants && <Button variant="secondary" disabled={busy} onPress={() => navigation.navigate('Feature', { feature: 'variants', productId: row.id })}>Manage SKU stock</Button>}
    {definition.detail && <Button variant="secondary" onPress={openDetail}>View details</Button>}
    {definition.kind === 'categories' && <Button variant="secondary" onPress={() => navigation.navigate('SearchResults', { category: row.name })}>Browse category</Button>}
    {definition.kind === 'locations' && row.latitude != null && row.longitude != null && <Button variant="secondary" icon="map-outline" onPress={() => Linking.openURL('https://www.openstreetmap.org/?mlat=' + encodeURIComponent(row.latitude) + '&mlon=' + encodeURIComponent(row.longitude)).catch(() => setError('Unable to open maps.'))}>Open reported location</Button>}
    {actions.map((action) => <Button key={action.label} variant="secondary" disabled={busy} onPress={() => onAction(action, row)}>{action.label}</Button>)}
  </View>;
  if (product) return <ProductCard product={row} navigation={navigation} busy={busy} footer={(actions.length || definition.detail || (user?.id === row.sellerId && row.hasVariants)) ? controls : null}
    onAdd={async () => { if (busy) return; setBusy(true); try { const result = await addToCart(row); if (result === false) setError('Unable to add this piece. Check its availability and try again.'); else setNotice('Added to your bag.'); } catch (failure) { setError(failure.message || 'Unable to add to bag.'); } finally { setBusy(false); } }} />;
  return <View style={[styles.card, family === 'conversation' && { backgroundColor: user?.id === (row.authorId || row.userId) ? '#EAF1E9' : '#fff' }]}>
    {(title || statusColumn) && <View style={{ gap: 10 }}>
      {!!title && <Text accessibilityRole="header" style={family === 'editorial' ? typography.headlineLgMobile : typography.headlineMd}>{String(title)}</Text>}
      {statusColumn && <StatusPill value={valueAt(row, statusColumn.key)} />}
    </View>}
    {row.default === true && <StatusPill value="Default account" />}
    {definition.columns.filter((column) => column !== titleColumn && column !== statusColumn).map((column) => <View key={column.key} style={{ gap: 5 }}>
      {family !== 'editorial' || !['body', 'version', 'updatedAt'].includes(column.key) ? <Text style={[typography.labelSm, styles.secondary]}>{column.label}</Text> : column.key !== 'body' && <Text style={[typography.labelSm, styles.secondary]}>{column.label}</Text>}
      {['status', 'paymentStatus', 'orderStatus', 'kycStatus'].includes(column.key) ? <StatusPill value={valueAt(row, column.key)} /> :
        family === 'metrics' && typeof valueAt(row, column.key) === 'number' ? <Text style={typography.headlineLgMobile}>{formatValue(valueAt(row, column.key), column.format)}</Text> :
          <Value value={valueAt(row, column.key)} format={column.format} label={column.label} onError={setError} />}
    </View>)}
    {controls}
  </View>;
});
const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 18, gap: 18 },
  secondary: { color: colors.outline }, image: { width: '100%', aspectRatio: 1.25, borderRadius: 14, backgroundColor: '#EAEEE6' },
  nested: { borderLeftWidth: 2, borderLeftColor: '#D6E2D4', paddingLeft: 12, gap: 8 },
});
