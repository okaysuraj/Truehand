import React, { useCallback, useEffect, useState } from 'react';
import { View, Share, Linking, useWindowDimensions } from 'react-native';
import * as Crypto from 'expo-crypto';
import { useFocusEffect } from '@react-navigation/native';
import { createMarketplaceFeatureHook } from '../../../shared/marketplace-state';
import { catalogFilters } from '../../../shared/feature-requests';
import { formatValue, canAct, valueAt } from '../../../shared/feature-contract';
import { Screen, Text, SearchField, Button, IconButton, EmptyState, Notice } from './ui';
import { LoadingState, Toast } from './ui/Feedback';
import Sheet from './ui/Sheet';
import Form, { ChoicePages, Choice } from './marketplace/FeatureForm';
import FeatureRecord from './marketplace/FeatureRecord';
import { presentationFor } from './marketplace/presentation';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import api from '../services/api';

const useMarketplaceFeature = createMarketplaceFeatureHook(React, api, () => Crypto.randomUUID());
export default function MarketplaceFeature({ feature, navigation, route }) {
  const user = useAuthStore((state) => state.user);
  const addToCart = useCartStore((state) => state.addToCart);
  const params = route?.params || {};
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [appliedValues, setAppliedValues] = useState({});
  const [filterError, setFilterError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const { width, fontScale } = useWindowDimensions();
  const {
    definition, permitted, error, setRevision, notice, actionResult, requestKey,
    setError, setActionResult, search, setSearch, setPage, filterForm, visibleOptions,
    optionsOwner, choicesRequestKey, choiceInfo, setChoicePages, busy, context,
    setFilters, hasContext, selection, selector, setSelection, visibleRows,
    setBusy, setNotice, setActionEditor, mutate, pages, page, actionEditor, contextKey,
  } = useMarketplaceFeature({
    feature, user, initialSearch: params.search || params.query || '', category: params.category,
    contextFor: (selected) => ({
      id: params.id || selected,
      sellerId: params.sellerId || params.artisanId || params.id || selected,
      supportId: params.supportId || params.id || selected,
      notificationId: params.notificationId || params.id || selected,
      orderId: params.orderId || params.order?.id || params.id || selected,
      fulfillmentId: params.fulfillmentId || params.id || selected,
      userId: user?.id,
      productId: params.productId || params.id || params.product?.id || selected,
      collectionId: params.collectionId || params.id || selected,
    }),
  });
  useFocusEffect(useCallback(() => { setRevision((value) => value + 1); }, [setRevision]));
  useEffect(() => { setSearch(params.search || params.query || ''); }, [params.search, params.query]);
  useEffect(() => { setComposerOpen(false); setConfirmation(null); }, [feature, contextKey, user?.id]);
  const accessible = (definition.public || user) && permitted;
  const presentation = presentationFor(feature);
  const columns = definition.kind === 'products' && width >= 360 && fontScale < 1.5 ? 2 : 1;
  const formAllowed = definition.form && user && hasContext && (!definition.form.prefill || visibleRows?.length > 0) &&
    (!definition.form.roles || definition.form.roles.includes(user.role)) && canAct(definition.form, visibleRows?.[0] || {}, user);
  const choices = {
    options: visibleOptions, choiceInfo: optionsOwner === choicesRequestKey ? choiceInfo : {},
    onChoicePage: (source, next) => setChoicePages((current) => ({ ...current, [source]: next })),
  };
  const act = (action, row) => {
    setError('');
    if (action.fields) setActionEditor({ action, row, owner: requestKey });
    else if (/^(Delete (category|collection)|Issue full refund|Suspend account|Block account|Withdraw product)/i.test(action.label)) setConfirmation({ action, row });
    else mutate(action, {}, undefined, row);
  };
  const editor = actionEditor?.owner === requestKey ? actionEditor : null;
  const result = actionResult?.owner === requestKey ? actionResult : null;
  const reset = () => {
    setAppliedValues({}); setFilters({}); setPage(0); setFilterError('');
    navigation.setParams({ category: undefined });
  };
  const footer = <>
    {accessible && definition.kind === 'label' && visibleRows?.length > 0 && <Button variant="secondary" icon="share-outline" onPress={() => Share.share({ message: definition.columns.map((column) => column.label + ': ' + formatValue(valueAt(visibleRows[0], column.key), column.format)).join('\n') }).catch(() => setError('Unable to share delivery label.'))}>Share delivery label</Button>}
    {accessible && pages > 1 && <View style={{ gap: 12 }}>
      <Text style={{ textAlign: 'center' }}>Page {page + 1} of {pages}</Text>
      <View style={{ flexDirection: 'row', gap: 12 }}><Button style={{ flex: 1 }} variant="secondary" disabled={page === 0 || busy} onPress={() => setPage((value) => value - 1)}>Previous</Button>
        <Button style={{ flex: 1 }} variant="secondary" disabled={page + 1 >= pages || busy} onPress={() => setPage((value) => value + 1)}>Next</Button></View>
    </View>}
  </>;
  const overlays = <>
    {!filtersOpen && !composerOpen && !editor && !result && !confirmation && <Toast message={error || notice} error={!!error} onDismiss={() => { setError(''); setNotice(''); }} />}
    <Sheet visible={filtersOpen} title="Filter & sort" onClose={() => setFiltersOpen(false)} scroll>
      <Notice error>{filterError}</Notice>
      {filtersOpen && <Form key={JSON.stringify(appliedValues)} definition={filterForm} initialValues={appliedValues} {...choices} busy={busy} hideTitle
        onSubmit={(form, values) => { try { const applied = catalogFilters(form, values, context); setAppliedValues(applied); setFilters(applied); setPage(0); setError(''); setFiltersOpen(false); } catch (failure) { setFilterError(failure.message); } }} />}
    </Sheet>
    <Sheet visible={!!editor} title={editor?.action.label || 'Edit details'} onClose={() => setActionEditor(null)} scroll>
      <Notice error>{error}</Notice>
      {editor && <Form key={editor.row.id + editor.action.label} definition={editor.action} initialValues={editor.row} {...choices} busy={busy} hideTitle
        onSubmit={(form, values, resetForm) => mutate(form, values, () => { resetForm(); setActionEditor(null); }, editor.row)} />}
    </Sheet>
    <Sheet visible={!!(composerOpen && formAllowed)} title={definition.form?.title || definition.form?.label || 'Edit details'} onClose={() => setComposerOpen(false)} scroll>
      <Notice error>{error}</Notice>
      {composerOpen && formAllowed && <Form key={feature + contextKey} definition={definition.form} initialValues={definition.form.prefill ? visibleRows?.[0] : undefined} {...choices} busy={busy} hideTitle
        onSubmit={(form, values, resetForm) => mutate(form, values, () => { resetForm(); setComposerOpen(false); })} />}
    </Sheet>
    <Sheet visible={!!result} title="Saved details" onClose={() => setActionResult(null)} scroll>
      {result?.columns.map((column) => <View key={column.key} style={{ gap: 4 }}><Text style={{ fontWeight: '600' }}>{column.label}</Text><Text selectable>{formatValue(result.data[column.key], column.format)}</Text></View>)}
      {result?.data.checkoutUrl && <Button icon="lock-closed-outline" onPress={() => Linking.openURL(result.data.checkoutUrl).catch(() => setError('Unable to open secure checkout.'))}>Open secure checkout</Button>}
      <Notice error>{error}</Notice>
    </Sheet>
    <Sheet visible={!!confirmation} title={confirmation?.action.label || 'Confirm action'} onClose={() => setConfirmation(null)} scroll>
      <Text>{confirmation?.row.name || confirmation?.row.orderNumber || confirmation?.row.email || 'This record'}</Text>
      <Text>This action takes effect immediately. Review the record before continuing.</Text>
      <Button busy={busy} onPress={() => mutate(confirmation.action, {}, () => setConfirmation(null), confirmation.row)}>{confirmation?.action.label || 'Confirm'}</Button>
      <Button variant="plain" onPress={() => setConfirmation(null)}>Keep record</Button><Notice error>{error}</Notice>
    </Sheet>
  </>;
  return <Screen navigation={navigation} title={feature === 'catalog' ? params.category || 'Explore' : definition.title}
    subtitle={definition.description || (feature === 'bank-accounts' ? 'New accounts need verification before they can receive payouts.' : definition.kind === 'products' ? 'Find a piece with a story.' : undefined)}
    back={route?.name !== 'Search'} right={<IconButton icon="grid-outline" label="Browse all features" onPress={() => navigation.navigate('FeatureDirectory')} />}
    onRefresh={accessible ? () => setRevision((value) => value + 1) : undefined} refreshing={accessible && visibleRows === null && !error && hasContext}
    scrollKey={requestKey} listData={accessible ? visibleRows || [] : []} listColumns={columns}
    keyExtractor={(row, index) => String(row.id ?? row.categoryId ?? index)}
    renderItem={({ item }) => <FeatureRecord row={item} definition={definition} feature={feature} setError={setError} navigation={navigation} busy={busy} setBusy={setBusy} addToCart={addToCart} setNotice={setNotice} user={user} onAction={act} />}
    listFooter={footer} overlay={overlays}>
    {!definition.public && !user ? <EmptyState icon="person-circle-outline" title="A little more personal" message="Sign in to see your records and continue." action="Sign in" onAction={() => navigation.navigate('Login')} /> : !permitted ?
      <EmptyState icon="lock-closed-outline" title="Account access" message="This workspace requires a different account role." /> : <>
        <Notice error onRetry={() => setRevision((value) => value + 1)}>{error}</Notice>
        {definition.search && <View style={{ gap: 12 }}>
          <SearchField value={search} onChangeText={(value) => { setSearch(value); setPage(0); }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}><Button variant="secondary" icon="options-outline" onPress={() => { setFilterError(''); setFiltersOpen(true); }}>{Object.keys(appliedValues).length ? 'Filters applied' : 'Filter & sort'}</Button>
            {(params.category || Object.keys(appliedValues).length > 0) && <Button variant="plain" onPress={reset}>Reset</Button>}</View>
        </View>}
        {!hasContext && <View style={{ gap: 12 }}><Text style={{ fontWeight: '600' }}>Choose a record</Text><Choice label="Record" labelKey={definition.contextLabel || 'name'} value={selection} options={visibleOptions[selector] || []} onChange={setSelection} />
          <ChoicePages source={selector} info={optionsOwner === choicesRequestKey ? choiceInfo[selector] : null} onPage={(next) => setChoicePages((current) => ({ ...current, [selector]: next }))} /></View>}
        {formAllowed && <Button icon={definition.form.prefill ? 'create-outline' : 'add'} onPress={() => { setError(''); setComposerOpen(true); }}>{definition.form.title || definition.form.label || 'Add details'}</Button>}
        {hasContext && visibleRows === null && !error && <LoadingState label="Loading records…" />}
        {visibleRows?.length === 0 && <EmptyState icon={definition.search ? 'search-outline' : presentation.icon} title={definition.search ? 'No pieces found' : presentation.empty} message={definition.search ? 'Try another search or adjust your filters.' : 'New records will appear here when they’re available.'} />}
      </>}
  </Screen>;
}
