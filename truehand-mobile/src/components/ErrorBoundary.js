import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import { colors, typography, radii } from '../theme/theme';
import Icon from './ui/Icon';
import { Text, TouchableOpacity, Button } from './ui';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    if (__DEV__) {
      console.warn(
        `[ErrorBoundary:${this.props.scope || 'General'}] Caught unhandled error:`,
        error,
        errorInfo,
      );
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  handleGoHome = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
    const navigation = this.props.navigation;
    if (navigation && typeof navigation.navigate === 'function') {
      try {
        navigation.navigate('MainTabs');
      } catch {
        // Fallback or ignore if cannot navigate
      }
    }
  };

  toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback) {
      if (typeof this.props.fallback === 'function') {
        return this.props.fallback({
          error: this.state.error,
          reset: this.handleReset,
        });
      }
      return this.props.fallback;
    }

    const isScreenScope = this.props.scope === 'Screen';

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.content}>
            <View style={styles.iconCircle}>
              <Icon
                name="alert-circle-outline"
                size={34}
                color={colors.secondary || '#97472a'}
              />
            </View>

            <Text style={[typography.headlineMd, styles.title]}>
              Something went wrong
            </Text>

            <Text style={[typography.bodyMd, styles.message]}>
              {isScreenScope
                ? 'We encountered an unexpected problem loading this section. Your bag and account information remain safe.'
                : 'We ran into an unexpected hiccup loading TrueHand. Please try reloading or head back to Discover.'}
            </Text>

            <View style={styles.buttonGroup}>
              <Button
                variant="primary"
                onPress={this.handleReset}
                icon="refresh-outline"
                style={styles.actionButton}
              >
                Try again
              </Button>

              {this.props.navigation && (
                <Button
                  variant="secondary"
                  onPress={this.handleGoHome}
                  icon="home-outline"
                  style={styles.actionButton}
                >
                  Go to Discover
                </Button>
              )}
            </View>

            {__DEV__ && this.state.error && (
              <View style={styles.devSection}>
                <TouchableOpacity
                  onPress={this.toggleDetails}
                  style={styles.devToggle}
                >
                  <Text style={styles.devToggleText}>
                    {this.state.showDetails ? 'Hide error details ▲' : 'Show error details ▼'}
                  </Text>
                </TouchableOpacity>

                {this.state.showDetails && (
                  <ScrollView style={styles.devDetailsScroll} nestedScrollEnabled>
                    <Text style={styles.devErrorText}>
                      {this.state.error?.toString() || 'Unknown error'}
                    </Text>
                    {this.state.errorInfo?.componentStack && (
                      <Text style={styles.devStackText}>
                        {this.state.errorInfo.componentStack}
                      </Text>
                    )}
                  </ScrollView>
                )}
              </View>
            )}
          </View>
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    maxWidth: 420,
    width: '100%',
    alignItems: 'center',
    backgroundColor: colors['surface-container-lowest'] || '#ffffff',
    borderRadius: radii.xl || 20,
    padding: 28,
    borderWidth: 1,
    borderColor: colors.separator || '#E8EBE5',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors['secondary-fixed'] || '#ffdbcf',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    color: colors.charcoal,
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    color: colors.outline,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonGroup: {
    width: '100%',
    gap: 12,
  },
  actionButton: {
    width: '100%',
  },
  devSection: {
    marginTop: 20,
    width: '100%',
  },
  devToggle: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  devToggleText: {
    fontSize: 12,
    color: colors.outline,
    fontWeight: '600',
  },
  devDetailsScroll: {
    maxHeight: 180,
    backgroundColor: '#1b1c1c',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  devErrorText: {
    color: '#ffdad6',
    fontSize: 11,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
    marginBottom: 6,
  },
  devStackText: {
    color: '#c1c8c3',
    fontSize: 10,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
  },
});

export default ErrorBoundary;
