export namespace NEvents {
  export const NEW_USER_ON_PLATFORM = 'NEW_USER_ON_PLATFORM';
  export const MTU_CLOSED = 'MTU_CLOSED';
  export const MTU_OPENED = 'MTU_OPENED';
  export const ASSET_REGISTERED = 'ASSET_REGISTERED';
  export const ASSET_ACCEPTED = 'ASSET_ACCEPTED';
  export const ASSET_REJECTED = 'ASSET_REJECTED';
  export const NEW_COMPANY = 'NEW_COMPANY';
  export const NEW_USER = 'NEW_USER';
  export const SETTLEMENT_FINISHED = 'SETTLEMENT_FINISHED';
}

export const getNotificationText = (event: string): any => {
  switch (event) {
    case NEvents.ASSET_REGISTERED: {
      return function assetRegistered(asset) {
        const companyName = asset?.ast_company?.cmp_name || 'Unknown Company';
        const nodeName = asset?.ast_node?.nd_name || 'Unknown Node';
        const capacity =
          asset?.ast_capacity !== undefined
            ? asset.ast_capacity
            : 'Unknown Capacity';
        const type = asset?.ast_type || 'Unknown Type';
        return `A new asset has been registered on the platform by ${companyName} at node ${nodeName} (Type: ${type}, Capacity: ${capacity}MW). Please visit the assets page for more information.`;
      };
    }
    case NEvents.MTU_CLOSED: {
      return function mtuClosed(body: { mtu_from: number; mtu_to: number }) {
        const fromDate = new Date(body.mtu_from);
        const toDate = new Date(body.mtu_to);

        const formatDate = (date: Date) =>
          date.toLocaleDateString('en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });

        const formatTime = (date: Date) =>
          date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });

        return `The MTU from ${formatDate(fromDate)} ${formatTime(fromDate)} to ${formatTime(toDate)} has been closed. You can now view the results on the MTUs page.`;
      };
    }
    case NEvents.MTU_OPENED: {
      return function mtuOpened() {
        const nextDay = new Date();
        nextDay.setDate(nextDay.getDate() + 1);

        const formatDate = (date: Date) =>
          date.toLocaleDateString('en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
        const fromDate = nextDay;

        return `The MTU window for ${formatDate(fromDate)} has been opened. Please submit your schedules for the next day.`;
      };
    }
    case NEvents.ASSET_ACCEPTED: {
      return function assetAccepted(asset) {
        const assetId = asset?.ast_id || 'Unknown ID';
        return `Your asset with ID "${assetId}" has been accepted. You can now manage this asset on the platform.`;
      };
    }
    case NEvents.ASSET_REJECTED: {
      return function assetRejected(asset) {
        const assetId = asset?.ast_id || 'Unknown ID';
        return `Your asset with ID "${assetId}" has been rejected. Please review the submission details and try again if necessary.`;
      };
    }
    case NEvents.SETTLEMENT_FINISHED: {
      return function settlementFinished() {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        const formatDate = (date: Date) =>
          date.toLocaleDateString('en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });

        return `The settlement for yesterday (${formatDate(yesterday)}) has been completed. Review your results in the Settlement page.`;
      };
    }
  }
};

export const getEmailBody = (event: string): any => {
  switch (event) {
    case NEvents.ASSET_REGISTERED: {
      return function assetRegistered(asset) {
        const companyName = asset?.aast_company?.cmp_name || 'Unknown Company';
        return `A new asset has been registered on the platform by ${companyName}. Please visit the assets page for more information.`;
      };
    }
    case NEvents.MTU_CLOSED: {
      return function mtuClosed(body: { mtu_from: number; mtu_to: number }) {
        const fromDate = new Date(body.mtu_from);
        const toDate = new Date(body.mtu_to);

        const formatDate = (date: Date) =>
          date.toLocaleDateString('en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });

        const formatTime = (date: Date) =>
          date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });

        return `The MTU from ${formatDate(fromDate)} ${formatTime(fromDate)} to ${formatTime(toDate)} has been closed. You can now view the results on the MTUs page.`;
      };
    }
  }
};
