import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Screen,
  Text,
  Field,
  Button,
  Group,
  Row,
  Section,
  Notice,
  EmptyState,
  useAccessibility,
} from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import Sheet from '../../components/ui/Sheet';
import Icon from '../../components/ui/Icon';
import useAccountRecords from '../../hooks/useAccountRecords';
import api from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { typography, colors, radii } from '../../theme/theme';
import { formatValue } from '../../../../shared/feature-contract';

export default function MySupportRequestsScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const { data, error, reload } = useAccountRecords(['/support']);
  const { highContrast } = useAccessibility();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const tickets = data?.[0] || [];
  const valid = subject.trim() && description.trim();

  async function submit() {
    if (busy || !valid) return;
    setBusy(true);
    setFormError('');
    try {
      await api.post('/support', {
        subject: subject.trim(),
        description: description.trim(),
        type: 'GENERAL',
      });
      setSubject('');
      setDescription('');
      setSheetOpen(false);
      setNotice('Support request created. We will get back to you shortly.');
      reload();
    } catch (failure) {
      setFormError(
        failure.response?.data?.error ||
          failure.response?.data?.message ||
          'Unable to submit your support request. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      navigation={navigation}
      title="Support requests"
      subtitle="Help, order inquiries, and artisan assistance."
      onRefresh={user ? reload : undefined}
      refreshing={!!user && !data && !error}
      footer={
        user && (
          <Button
            icon="add-circle-outline"
            onPress={() => {
              setSubject('');
              setDescription('');
              setFormError('');
              setSheetOpen(true);
            }}
          >
            Create new ticket
          </Button>
        )
      }
    >
      <Notice error onRetry={reload}>
        {error}
      </Notice>
      <Notice>{notice}</Notice>

      {!user ? (
        <EmptyState
          icon="help-circle-outline"
          title="Sign in to reach support"
          message="Sign in to view your open inquiries or contact our artisan concierge team."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !data && !error ? (
        <LoadingState label="Loading your support history…" />
      ) : tickets.length === 0 ? (
        <EmptyState
          icon="chatbubbles-outline"
          title="No open support requests"
          message="Need assistance with an order, craft question, or delivery? We're here to help."
          action="Ask a question"
          onAction={() => {
            setSubject('');
            setDescription('');
            setFormError('');
            setSheetOpen(true);
          }}
        />
      ) : (
        <Section title="Your tickets">
          <Group>
            {tickets.map((ticket, index) => (
              <Row
                key={ticket.id || index}
                icon="chatbubble-ellipses-outline"
                title={ticket.subject}
                subtitle={`${ticket.requestId || `#${ticket.id}`} · Updated ${ticket.lastUpdate ? formatValue(ticket.lastUpdate, 'date') : 'Recently'}`}
                last={index === tickets.length - 1}
                trailing={<StatusPill value={ticket.status || 'OPEN'} />}
                onPress={() =>
                  navigation.navigate('SupportRequestDetailScreen', {
                    ticketId: ticket.id,
                    id: ticket.id,
                  })
                }
              />
            ))}
          </Group>
        </Section>
      )}

      {/* New Support Ticket Sheet */}
      <Sheet
        visible={sheetOpen}
        title="Contact support"
        onClose={() => {
          if (!busy) setSheetOpen(false);
        }}
        scroll
      >
        <Notice error>{formError}</Notice>

        <View style={{ gap: 16 }}>
          <Field
            label="Subject"
            placeholder="Brief summary of your question"
            maxLength={255}
            value={subject}
            onChangeText={setSubject}
            editable={!busy}
          />

          <Field
            label="Description"
            hint="Please include any order numbers, artisan names, or specific details."
            placeholder="Explain what happened or what you need help with…"
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
            editable={!busy}
          />

          <Button
            busy={busy}
            disabled={!valid || busy}
            onPress={submit}
            style={{ marginTop: 8 }}
          >
            Submit support request
          </Button>
        </View>
      </Sheet>
    </Screen>
  );
}
