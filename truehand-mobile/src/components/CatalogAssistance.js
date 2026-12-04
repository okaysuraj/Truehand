import React, { useState } from 'react';
import { ScrollView, View, Keyboard } from 'react-native';
import * as Crypto from 'expo-crypto';
import {
  Screen,
  Text,
  Field,
  Button,
  Group,
  Notice,
  EmptyState,
  Section,
} from './ui';
import { LoadingState } from './ui/Feedback';
import ProductCard from './ProductCard';
import { useAuthStore } from '../store/useAuthStore';
import api from '../services/api';
import { createCatalogAssistanceHook } from '../../../shared/catalog-assistance';
import { formatValue } from '../../../shared/feature-contract';
import { colors, typography } from '../theme/theme';

const useAssistance = createCatalogAssistanceHook(
  React,
  api,
  () => Crypto.randomUUID(),
);

export default function CatalogAssistance({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const state = useAssistance(user?.id);
  const [question, setQuestion] = useState('');
  const [search, setSearch] = useState('');

  const submit = () => {
    Keyboard.dismiss();
    if (!question.trim()) return;
    state.ask(question, search);
  };

  return (
    <Screen
      navigation={navigation}
      title="A little help finding it"
      subtitle="Tell us what you have in mind."
      keyboard
      onRefresh={user ? state.retry : undefined}
      refreshing={state.loading}
      listData={state.history}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <Group style={{ padding: 18, gap: 10 }}>
          <Text style={typography.labelMd}>{item.question}</Text>
          <Text style={{ lineHeight: 22 }}>{item.response}</Text>
          <Text style={[typography.labelSm, { color: colors.outline }]}>
            {formatValue(item.createdAt, 'date')}
          </Text>
        </Group>
      )}
    >
      <Notice error onRetry={state.retry}>
        {state.error}
      </Notice>
      {!user ? (
        <EmptyState
          icon="chatbubbles-outline"
          title="Find a piece with a story"
          message="Sign in to ask for personalized recommendations from our catalog."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : (
        <>
          <Text style={{ color: colors.outline, lineHeight: 22 }}>
            Tell us what you have in mind. We’ll look through the available collection to find handcrafted pieces that match.
          </Text>
          <Field
            label="What are you looking for?"
            placeholder="A thoughtful housewarming gift, ceramic dinnerware, a blue scarf…"
            multiline
            maxLength={1000}
            value={question}
            onChangeText={setQuestion}
          />
          <Field
            label="Exact search terms (optional)"
            placeholder="e.g. terracotta, linen, brass"
            maxLength={200}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            onSubmitEditing={submit}
          />
          <Button
            busy={state.busy}
            disabled={!question.trim()}
            icon="search"
            onPress={submit}
          >
            Search catalog
          </Button>
          {state.reply && (
            <Section title="Found for you">
              <Group style={{ padding: 18 }}>
                <Text style={{ lineHeight: 24 }}>{state.reply.response}</Text>
              </Group>
              {state.reply.products?.length > 0 && (
                <ScrollView
                  horizontal
                  directionalLockEnabled
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
                >
                  {state.reply.products.map((product) => (
                    <View key={product.id} style={{ width: 230 }}>
                      <ProductCard
                        compact
                        product={product}
                        navigation={navigation}
                      />
                    </View>
                  ))}
                </ScrollView>
              )}
            </Section>
          )}
          <Button
            variant="secondary"
            onPress={() => navigation.navigate('Feature', { feature: 'support' })}
          >
            Contact support
          </Button>
          <Text accessibilityRole="header" style={typography.headlineMd}>
            Previous requests
          </Text>
          {state.loading && <LoadingState label="Loading requests…" />}
          {!state.loading && !state.history.length && (
            <EmptyState
              icon="chatbubble-outline"
              title="Your first conversation starts here"
              message="Ask a question above and our curator assistant will help you find the right craft."
            />
          )}
        </>
      )}
    </Screen>
  );
}
