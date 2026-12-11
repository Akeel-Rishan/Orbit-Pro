import NetInfo, { NetInfoStateType } from '@react-native-community/netinfo';

export function mockConnectivity() {
  let notify: Parameters<typeof NetInfo.addEventListener>[0] = () => {};
  const subscription = jest.mocked(NetInfo.addEventListener);
  const original = subscription.getMockImplementation();
  subscription.mockImplementation(listener => {
    notify = listener;
    return () => {
      notify = () => {};
    };
  });

  return {
    restore: () => subscription.mockImplementation(original!),
    setOnline(online: boolean) {
      notify(
        online
          ? {
              type: NetInfoStateType.other,
              isConnected: true,
              isInternetReachable: true,
              details: { isConnectionExpensive: false },
            }
          : {
              type: NetInfoStateType.none,
              isConnected: false,
              isInternetReachable: false,
              details: null,
            },
      );
    },
  };
}
