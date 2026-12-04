import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Screen,
  Text,
  Button,
  Group,
  EmptyState,
  Notice,
  Section,
  useAccessibility,
} from '../../components/ui';
import { LoadingState, StatusPill } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import useAccountRecords from '../../hooks/useAccountRecords';
import { typography, colors, radii } from '../../theme/theme';
import { formatValue } from '../../../../shared/feature-contract';

export default function SupportRequestDetailScreen({ navigation, route }) {
  const id = route?.params?.ticketId || route?.params?.supportId || route?.params?.id;
  const valid = /^\d+$/.test(String(id || ''));
  const { user, data, error, reload } = useAccountRecords(
    valid ? ['/support/' + id] : [],
  );
  const ticket = data?.[0];
  const { highContrast } = useAccessibility();

  return (
    <Screen
      navigation={navigation}
      title="Support ticket"
      subtitle={ticket?.requestId ? `Ref: ${ticket.requestId}` : undefined}
      onRefresh={valid && user ? reload : undefined}
      refreshing={valid && !!user && !data && !error}
    >
      <Notice error onRetry={reload}>
        {error}
      </Notice>

      {!user ? (
        <EmptyState
          icon="chatbubbles-outline"
          title="Sign in to view ticket"
          message="Sign in to follow up on your support conversation and resolution updates."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : !valid ? (
        <EmptyState
          icon="help-circle-outline"
          title="Choose a support request"
          message="Select a ticket from your support history to review updates."
          action="View support history"
          onAction={() => navigation.navigate('MySupportRequestsScreen')}
        />
      ) : !data && !error ? (
        <LoadingState label="Loading request details…" />
      ) : null}

      {ticket && (
        <View style={styles.container}>
          {/* Ticket Overview Card */}
          <Group style={[styles.ticketCard, highContrast && styles.contrastBorder]}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.badgeRow}>
                  <StatusPill value={ticket.status || 'OPEN'} />
                  {ticket.type && (
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>
                        {ticket.type.replace(/_/g, ' ')}
                      </Text>
                    </View>
                  )}
                </View>
                <Text accessibilityRole="header" style={typography.headlineMd}>
                  {ticket.subject}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={{ gap: 6 }}>
              <Text style={styles.metaLabel}>Issue description</Text>
              <Text style={styles.descriptionText}>
                {ticket.description}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaGrid}>
              <View>
                <Text style={styles.metaLabel}>Ticket reference</Text>
                <Text selectable style={styles.metaValue}>
                  {ticket.requestId || `#${ticket.id}`}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.metaLabel}>Last activity</Text>
                <Text style={styles.metaValue}>
                  {ticket.lastUpdate
                    ? formatValue(ticket.lastUpdate, 'date')
                    : 'Recent'}
                </Text>
              </View>
            </View>
          </Group>

          {/* Action Hub */}
          <Section title="Next steps">
            <View style={{ gap: 12 }}>
              <Button
                icon="chatbubble-ellipses-outline"
                onPress={() =>
                  navigation.navigate('Feature', {
                    feature: 'support-conversation',
                    supportId: id,
                  })
                }
              >
                Open live conversation
              </Button>

              {ticket.orderId && (
                <Button
                  variant="secondary"
                  icon="cube-outline"
                  onPress={() =>
                    navigation.navigate('OrderDetail', { id: ticket.orderId })
                  }
                >
                  View related order
                </Button>
              )}

              <Button
                variant="secondary"
                icon="arrow-back-outline"
                onPress={() => navigation.navigate('MySupportRequestsScreen')}
              >
                All support requests
              </Button>
            </View>
          </Section>

          {/* Reassurance Footer */}
          <View style={styles.footerNote}>
            <Icon name="shield-checkmark-outline" size={18} color={colors.primary} />
            <Text style={styles.footerNoteText}>
              Our concierge team typically reviews and replies to tickets within 2–4 hours.
            </Text>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  ticketCard: {
    padding: 20,
    gap: 16,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  typeBadge: {
    backgroundColor: '#F0F3EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeText: {
    ...typography.caption,
    color: colors.outline,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.outline,
    marginBottom: 2,
  },
  descriptionText: {
    ...typography.bodyMd,
    color: colors.charcoal,
    lineHeight: 24,
  },
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaValue: {
    ...typography.bodySm,
    fontWeight: '600',
    color: colors.charcoal,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radii.small,
    backgroundColor: '#E6EFE8',
  },
  footerNoteText: {
    ...typography.bodySm,
    color: colors.primary,
    flex: 1,
    lineHeight: 18,
  },
});
