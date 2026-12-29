// ─── User ───────────────────────────────────────────────────────────────────

export interface UserItem {
  adminUserId: string
  userId: string
  userName: string
  userEmail: string
  tmpUserEmail?: string | null
  userStatus: string          // "Active" | "Disabled" | "Pending" etc.
  previousUserStatus?: string | null
  createdDate?: string | null
  invitedDate?: string | null
  invitedBy?: string | null
  rolesList?: string | null   // comma-separated string e.g. "Admin,User,OWNER"
  roles?: unknown[]
  customRoleId?: string | null
  customRoleName?: string | null
  customRoleDesc?: string | null
  tags?: string | null        // comma-separated string e.g. "test,local"
  isOrgInitialUser?: string | null  // "YES" | "NO"
}

export interface GetUsersPayload {
  search?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface InviteUserPayload {
  userName: string
  userEmail: string
  tmpUserEmail: string  // API validates this field for invite
  name?: string
  lastName?: string
  phoneNumber?: string
  customRoleId?: string
  rolesList?: string   // comma-separated string e.g. "ADMIN,USER"
  tags?: string        // comma-separated string e.g. "prod,backend"
}

export interface InviteUserWithLinkPayload {
  userName: string
  userEmail: string
  tmpUserEmail: string
  customRoleId?: string
  CustomRoleId?: string  // PascalCase variant for backends that require it
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string
}

export interface UpdateUserPayload {
  name?: string
  lastName?: string
  phoneNumber?: string
  customRoleId?: string
  CustomRoleId?: string  // PascalCase variant for backends that require it
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string e.g. "prod,backend"
}

// ─── Custom Role ─────────────────────────────────────────────────────────────

export interface PermissionItem {
  controllerName: string
  apiName: string
  isAllowed: boolean
}

export interface ControllerPermissions {
  controllerName: string
  apiPermissions: PermissionItem[]
}

export interface CustomRoleItem {
  roleId: string
  orgId?: string
  roleName: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  roleCreatedDate?: string
  permissions?: ControllerPermissions[]
}

export interface GetCustomRolesPayload {
  search?: string
  page?: number
  limit?: number
}

export interface AddCustomRolePayload {
  roleName: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  permissions?: ControllerPermissions[]
}

export interface UpdateCustomRolePayload {
  roleName?: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  permissions?: ControllerPermissions[]
}

// ─── API Key ─────────────────────────────────────────────────────────────────

export interface ApiKeyItem {
  keyId: string
  apiKey?: string | null          // key value (only on creation)
  orgId?: string
  keyName?: string | null
  keyCreatedDate?: string | null
  keyExpiredDate?: string | null
  keyDescription?: string | null
  keyStatus?: string | null       // null = active in some cases
  rolesList?: string | null       // comma-separated string
  roles?: unknown[]
  customRoleId?: string | null
  customRoleName?: string | null
  customRoleDesc?: string | null
}

export interface GetApiKeysPayload {
  search?: string
  page?: number
  limit?: number
}

export interface AddApiKeyPayload {
  keyName: string
  keyDescription?: string
  customRoleId?: string
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string e.g. "prod,backend"
}

export interface UpdateApiKeyPayload {
  keyName?: string
  keyDescription?: string
  customRoleId?: string
  CustomRoleId?: string  // PascalCase variant for backends that require it
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string e.g. "prod,backend"
}

// ─── Payment Gateway ─────────────────────────────────────────────────────────

export interface PaymentGatewayItem {
  id: string
  orgId?: string | null
  scheme?: string | null          // "PleasePayment" — กำหนดได้แค่ตอน Add เท่านั้น
  code?: string | null
  description?: string | null
  endpointBaseUrl?: string | null
  endpointOrgId?: string | null
  endpointMerchantId?: string | null
  apiKey?: string | null          // secret, ไม่ return กลับมาตอนแสดง list
  tags?: string | null
  createdDate?: string | null
}

export interface GetPaymentGatewaysPayload {
  FullTextSearch?: string
  Scheme?: string
  Offset?: number
  Limit?: number
}

export interface AddPaymentGatewayPayload {
  Scheme: string
  Code: string
  Description?: string
  EndpointBaseUrl?: string
  EndpointOrgId?: string
  EndpointMerchantId?: string
  ApiKey?: string
  Tags?: string
}

export interface UpdatePaymentGatewayPayload {
  Code: string
  Description?: string
  EndpointBaseUrl?: string
  EndpointOrgId?: string
  EndpointMerchantId?: string
  ApiKey?: string
  Tags?: string
}

// ─── Merchant ────────────────────────────────────────────────────────────────

export interface MerchantItem {
  id: string
  orgId?: string | null
  code?: string | null
  name?: string | null
  description?: string | null
  contactEmail?: string | null
  tags?: string | null
  contactPhone?: string | null
  payinFeePct?: number | null
  payoutFeePct?: number | null
  payinMinAmount?: number | null
  payinMaxAmount?: number | null
  payoutMinAmount?: number | null
  payoutMaxAmount?: number | null
  status?: string | null
  createdDate?: string | null
  payInBankAccountCount?: number | null
  payOutBankAccountCount?: number | null
  currentBalance?: number | null
  currentBalanceDecimal?: number | null
  discardCent?: boolean | null
  includeGlobalBankAccount?: boolean | null
  bankAccountSelectionPolicy?: string | null
  statusReason?: string | null
  whitelistBankAccountNamesArr?: string[] | null
  payinDailyTxAmountLimit?: number | null
  payinDailyTxCountLimit?: number | null
  currentPayinDailyTxAmount?: number | null
  currentPayinDailyTxCount?: number | null
  payinExpireMinute?: number | null
  riskPolicyId?: string | null
  payoutPartialCountLimitP2P?: number | null
  payoutNotMatchActionP2P?: string | null
  payoutSelectionTypeP2P?: string | null
  payInBankCustodyType?: string | null
  payInFeeWalletSource?: string | null
  payOutFeeWalletSource?: string | null
  currentPointBalance?: number | null
  paymentGatewayId?: string | null
}

export interface GetMerchantsPayload {
  FullTextSearch?: string
  page?: number
  limit?: number
  Status?: string
  IncludeGlobalBankAccount?: boolean
}

export interface AddMerchantPayload {
  OrgCustomId?: string
  OrgName?: string
  OrgDescription?: string
  OrgType?: string
  Tags?: string
  Status?: string
  Merchant?: {
    Code?: string
    Name?: string
    ContactEmail?: string
    ContactPhone?: string
    PayinFeePct?: number | string
    PayoutFeePct?: number | string
    PayinMinAmount?: number | string
    PayinMaxAmount?: number | string
    PayoutMinAmount?: number | string
    PayoutMaxAmount?: number | string
    DiscardCent?: boolean
    IncludeGlobalBankAccount?: boolean
    WhitelistBankAccountNamesArr?: string[]
    PayinDailyTxAmountLimit?: number | string
    PayinDailyTxCountLimit?: number | string
    PayinExpireMinute?: number
    PayInBankCustodyType?: string
    PaymentGatewayId?: string | null
  }
}

export interface UpdateMerchantPayload {
  Code?: string
  Name?: string
  ContactEmail?: string
  ContactPhone?: string
  PayinFeePct?: number | string
  PayoutFeePct?: number | string
  PayinMinAmount?: number | string
  PayinMaxAmount?: number | string
  PayoutMinAmount?: number | string
  PayoutMaxAmount?: number | string
  DiscardCent?: boolean
  IncludeGlobalBankAccount?: boolean
  WhitelistBankAccountNamesArr?: string[]
  PayinDailyTxAmountLimit?: number | string
  PayinDailyTxCountLimit?: number | string
  PayinExpireMinute?: number
  RiskPolicyId?: string | null
  PayoutPartialCountLimitP2P?: number
  PayoutNotMatchActionP2P?: string
  PayoutSelectionTypeP2P?: string
  PayInFeeWalletSource?: string
  PayOutFeeWalletSource?: string
  PaymentGatewayId?: string | null
  BankAccountSelectionPolicy?: string
}

// ─── Merchant Org Users & API Keys ───────────────────────────────────────────

export interface OrgUserItem {
  orgUserId: string
  userId?: string | null
  userName?: string | null
  userEmail?: string | null
  tmpUserEmail?: string | null
  userStatus?: string | null
  tags?: string | null
  rolesList?: string | null
  roles?: unknown[]
  isOrgInitialUser?: string | null
  createdDate?: string | null
  invitedDate?: string | null
  invitedBy?: string | null
}

// ─── Admin: all org users across every organization ─────────────────────────

export interface AdminOrgUserItem {
  userId?: string | null
  userName?: string | null
  userEmail?: string | null
  name?: string | null
  lastName?: string | null
  orgCount?: number
}

export interface UserOrganizationItem {
  orgUserId: string
  orgCustomId?: string | null
  userName?: string | null
  userStatus?: string | null
  orgName?: string | null
  orgType?: string | null
  orgStatus?: string | null
  custodyType?: string | null
}

export interface OrganizationPolicyData {
  id?: string | null
  orgId?: string | null
  webWhitelistIps?: string | null
  apiWhitelistIps?: string | null
  webBlacklistIps?: string | null
  apiBlacklistIps?: string | null
  createdDate?: string | null
}

export interface OrganizationPolicyPayload {
  WebWhitelistIps?: string
  ApiWhitelistIps?: string
  WebBlacklistIps?: string
  ApiBlacklistIps?: string
}

export interface OrgApiKeyItem {
  keyId: string
  apiKey?: string | null
  keyName?: string | null
  keyDescription?: string | null
  keyStatus?: string | null
  keyCreatedDate?: string | null
  rolesList?: string | null
  roles?: unknown[]
}

export interface InviteOrgUserPayload {
  UserName: string
  UserEmail: string
}

// ─── Bank Account ────────────────────────────────────────────────────────────

export interface BankItem {
  bankCode: string
  bankName?: string | null
  bankShortName?: string | null
  bankNameEng?: string | null
  bankNameTh?: string | null
  qrSupportFlag?: boolean | null
  type?: string | null
}

export interface BankAccountItem {
  accountId: string
  bankAccountId?: string | null
  orgId?: string | null
  bankCode?: string | null
  bankName?: string | null
  accountNumber?: string | null
  accountName?: string | null
  promptPayId?: string | null
  tags?: string | null
  accountType?: string | null       // "PromptPay" | "Native"
  accountCategory?: string | null   // "PayIn" | "PayOut"
  accountLevel?: string | null      // "Global" | "Selected"
  custodyType?: string | null       // "MerchantOwn" | "PlatformOwn"
  payinMinAmount?: number | null
  payinMaxAmount?: number | null
  payoutMinAmount?: number | null
  payoutMaxAmount?: number | null
  dailyQuota?: number | null
  currentPayinDailyTxAmount?: number | null
  currentPayinDailyTxCount?: number | null
  currentPayinLastTxEpoch?: number | null
  currentBalance?: number | null
  status?: string | null
  createdDate?: string | null
  merchantLinkCount?: number | null
  currentWalletBalance?: number | null
  currentWalletBalanceDecimal?: number | null
  selectedChannel?: string | null    // "LINE" | "SMS"
  isNativeQrSupport?: boolean | null
  isRandomCent?: boolean | null
  decimalAction?: string | null
  bookBankFileDocumentId?: string | null
  bankConfigObj?: BankAccountConfigItem | null
}

export interface BankAccountConfigItem {
  isSandbox?: boolean | null
  billerId?: string | null
  ref3Prefix?: string | null
  apiKey?: string | null
  apiSecret?: string | null
}

export interface UpdateBankAccountConfigPayload {
  IsSandbox?: boolean
  BillerId?: string
  Ref3Prefix?: string
  ApiKey?: string
  ApiSecret?: string
}

export interface GetBankAccountsPayload {
  FullTextSearch?: string
  AccountCategory?: string
  AccountType?: string
  AccountLevel?: string
  CustodyType?: string
  page?: number
  limit?: number
}

export interface AddBankAccountPayload {
  BankCode?: string
  AccountNumber?: string
  AccountName?: string
  PromptPayId?: string
  Tags?: string
  AccountType?: string
  AccountCategory?: string
  AccountLevel?: string
  CustodyType?: string
  PayinMinAmount?: number
  PayinMaxAmount?: number
  PayoutMinAmount?: number
  PayoutMaxAmount?: number
  DailyQuota?: number
  IsRandomCent?: boolean
  DecimalAction?: string
}

export interface UpdateBankAccountPayload {
  BankCode?: string
  AccountNumber?: string
  AccountName?: string
  PromptPayId?: string
  Tags?: string
  AccountType?: string
  AccountLevel?: string
  PayinMinAmount?: number
  PayinMaxAmount?: number
  PayoutMinAmount?: number
  PayoutMaxAmount?: number
  DailyQuota?: number
  IsRandomCent?: boolean
  DecimalAction?: string
}

export interface BankAccountMerchantItem {
  merchantId: string
  merchantName?: string | null
  merchantCode?: string | null
  isSelected?: boolean | null
}

// ─── Crypto Accounts (Currency Accounts) ────────────────────────────────────

export interface CurrencyAccountItem {
  accountId: string
  orgId?: string | null
  currency?: string | null           // e.g. "BTC", "KAS"
  currencyName?: string | null       // e.g. "Bitcoin", "Kaspa"
  currencyCategory?: string | null   // "FIAT" | "CRYPTO"
  accountKycName?: string | null
  accountKycId?: string | null
  accountKycEmail?: string | null
  accountKycPhone?: string | null
  tags?: string | null
  accountType?: string | null        // "PayIn" | "Transit" | "PayOut"
  accountLevel?: string | null       // "Global" | "Selected"
  status?: string | null

  // Crypto-specific
  cryptoWalletId?: string | null
  cryptoWalletNetwork?: string | null
  cryptoWalletType?: string | null
  cryptoDerivationPath?: string | null
  cryptoQrScheme?: string | null
  cryptoAddressPrefix?: string | null
  cryptoTokenContract?: string | null
  cryptoDecimal?: number | null
  cryptoExtendedPublicKey?: string | null
  cryptoNextAddressIndex?: number | null
  cryptoAddressBranch?: number | null

  // Bank (fiat) — reserved for future use
  bankCode?: string | null
  bankName?: string | null
  bankAccountName?: string | null
  bankAccountNo?: string | null
  bankPromptPayId?: string | null
  bankAccountType?: string | null
  bankIsNativeQrSupport?: boolean | null

  // Policy / limits
  txMinAmount?: number | null
  txMaxAmount?: number | null
  dailyTotalAmountLimit?: number | null
  dailyTotalCountLimit?: number | null
  currentTotalLimit?: number | null
  currentTotalCount?: number | null
  currentBalance?: number | null
  isRandomCent?: boolean | null
  decimalAction?: string | null

  createdDate?: string | null
  merchantLinkCount?: number | null
  currentWalletBalance?: number | null
  currentWalletBalanceDecimal?: number | null
}

export interface GetCurrencyAccountsPayload {
  FullTextSearch?: string
  CurrencyCode?: string
  CurrencyCategory?: string
  AccountType?: string
  AccountLevel?: string
  page?: number
  limit?: number
}

export interface AddCurrencyAccountPayload {
  Currency?: string
  CurrencyName?: string
  CurrencyCategory?: string   // "FIAT" | "CRYPTO"
  AccountType?: string        // "PayIn" | "Transit" | "PayOut"
  AccountLevel?: string       // "Global" | "Selected"
  Tags?: string

  CryptoWalletNetwork?: string
  CryptoWalletType?: string
  CryptoDerivationPath?: string
  CryptoQrScheme?: string
  CryptoAddressPrefix?: string
  CryptoTokenContract?: string
  CryptoDecimal?: number
  CryptoExtendedPublicKey?: string
  CryptoAddressBranch?: number

  TxMinAmount?: number
  TxMaxAmount?: number
  DailyTotalAmountLimit?: number
  DailyTotalCountLimit?: number
  IsRandomCent?: boolean
  DecimalAction?: string

  AccountKycName?: string
  AccountKycId?: string
  AccountKycEmail?: string
  AccountKycPhone?: string
}

export interface UpdateCurrencyAccountPayload {
  AccountLevel?: string
  Tags?: string
  CryptoDerivationPath?: string
  CryptoQrScheme?: string
  CryptoAddressPrefix?: string
  CryptoTokenContract?: string
  CryptoDecimal?: number
  CryptoAddressBranch?: number
  TxMinAmount?: number
  TxMaxAmount?: number
  DailyTotalAmountLimit?: number
  DailyTotalCountLimit?: number
  IsRandomCent?: boolean
  DecimalAction?: string
}

// ─── QR Payment ──────────────────────────────────────────────────────────────

export interface SubmitPaymentRequestPayload {
  RefId: string
  RefId1?: string
  RefId2?: string
  Description?: string
  Currency?: string
  RequestedAmount: number
  QrProvider?: string
  SelectedPayInBankAccountId?: string
  PayerName?: string
}

export interface PaymentRequestResponse {
  id?: string
  referenceId?: string
  requestedAmount?: number
  generatedAmount?: number
  currency?: string
  qrCode?: string
  qrCodeImage?: string
  isQrAvailable?: boolean | null
  payInBankAccountNo?: string
  payInBankAccountName?: string
  payInBankCode?: string
  payInPromptPayId?: string | null
  websocketPath?: string
  sessionId?: string
  slipUploadUrl?: string | null
  paymentStatusUrl?: string | null
}

// ─── Pay-In Requests ─────────────────────────────────────────────────────────

export interface PayInRequestItem {
  id: string
  createdDate?: string | null
  orgId?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  generatedAmount?: number | null
  requestedAmount?: number | null
  currency?: string | null
  status?: string | null
  statusCode?: string | null
  statusReason?: string | null
  refId?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  paymentTxId?: string | null
  payerName?: string | null
  // bank account fields (API uses lowercase 'payin')
  payinBankCode?: string | null
  payinBankAccountNo?: string | null
  payinBankAccountName?: string | null
  payinPromptPayId?: string | null
  payinAccountType?: string | null
  payinAccountLevel?: string | null
  // P2P / fee fields
  payinIsPeerToPeer?: boolean | null
  payinPeer2PeerPayoutId?: string | null
  payInFeeDecimal?: number | null
  payInFeePct?: number | null
  payInSlipUploadCount?: number | null
  noticeCount?: number | null
}

export interface PayInRequestDetail extends PayInRequestItem {
  orgId?: string | null
  description?: string | null
  qrProvider?: string | null
  responseDataObj?: string | null
  processingSteps?: string[] | null
  processingMessages?: string | null
  merchantId?: string | null
  paymentTxId?: string | null
  direction?: string | null
  jobId?: string | null
  slipUploadUrl?: string | null
  paymentStatusUrl?: string | null
  expireDate?: string | null
}

export interface GetPayInRequestsPayload {
  FullTextSearch?: string
  Direction?: string
  Status?: string
  FromDate?: string
  ToDate?: string
  Page?: number
  Limit?: number
  IsPeerToPeer?: boolean
}

// ─── Pay-In Transactions ─────────────────────────────────────────────────────

export interface PaymentTxJobParameter {
  name?: string | null
  value?: string | null
}

export interface PaymentTxJob {
  id?: string | null
  orgId?: string | null
  status?: string | null
  jobMessage?: string | null
  jobMessage2?: string | null
  name?: string | null
  tags?: string | null
  description?: string | null
  type?: string | null
  progressPct?: number | null
  succeedCount?: number | null
  failedCount?: number | null
  createdDate?: string | null
  startDate?: string | null
  endDate?: string | null
  parameters?: PaymentTxJobParameter[] | null
}

export interface PayInTxItem {
  id: string
  orgId?: string | null
  merchantId?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  paymentRequestId?: string | null
  description?: string | null
  currency?: string | null
  tags?: string | null
  status?: string | null
  statusReason?: string | null
  direction?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  payerName?: string | null
  payInFeePct?: number | null
  payInFee?: number | null
  payInFeeDecimal?: number | null
  payInTotalAmount?: number | null
  payInTotalAmountDecimal?: number | null
  discardCent?: boolean | null
  payInBankAccountId?: string | null
  payInBankCode?: string | null
  payInBankAccountNo?: string | null
  payInBankAccountName?: string | null
  payInPromptPayId?: string | null
  payInAccountType?: string | null
  fromBankCode?: string | null
  fromBankAccountNo?: string | null
  fromBankAccountName?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  txIsPeerToPeer?: boolean | null
  processingMessages?: string | null
  createdDate?: string | null
  processingSteps?: string[] | null
  rawInputObj?: unknown | null
  jobId?: string | null
  noticeCount?: number | null
}

export interface PayInTxDetail extends PayInTxItem {
  rawInput?: string | null
  rawInputObj?: unknown | null
}

export interface GetPayInTxPayload {
  FullTextSearch?: string
  Status?: string
  FromDate?: string
  ToDate?: string
  Page?: number
  Limit?: number
  IsPeerToPeer?: boolean
}

// ─── Pay-Out Transactions ─────────────────────────────────────────────────────

export interface PayOutTxItem {
  id: string
  orgId?: string | null
  merchantId?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  paymentRequestId?: string | null
  description?: string | null
  currency?: string | null
  tags?: string | null
  status?: string | null
  statusReason?: string | null
  direction?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  payoutFeePct?: number | null
  payOutFeePct?: number | null
  payoutFeeDecimal?: number | null
  payOutTotalAmountDecimal?: number | null
  payoutFeePayer?: string | null
  payInBankCode?: string | null
  payInBankAccountNo?: string | null
  payInBankAccountName?: string | null
  payInPromptPayId?: string | null
  payOutBankCode?: string | null
  payOutBankAccountNo?: string | null
  payOutBankAccountName?: string | null
  payOutPromptPayId?: string | null
  payOutAccountType?: string | null
  fromBankCode?: string | null
  fromBankAccountNo?: string | null
  fromBankAccountName?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  txIsPeerToPeer?: boolean | null
  processingMessages?: string | null
  createdDate?: string | null
  processingSteps?: string[] | null
  rawInputObj?: unknown | null
  jobId?: string | null
  noticeCount?: number | null
  payoutIsWithdrawal?: boolean | null
}

export interface PayOutTxDetail extends PayOutTxItem {
  rawInput?: string | null
}

export interface GetPayOutTxPayload {
  FullTextSearch?: string
  Status?: string
  FromDate?: string
  ToDate?: string
  Page?: number
  Limit?: number
  IsPeerToPeer?: boolean
}

// ─── Wallet ──────────────────────────────────────────────────────────────────

export interface WalletItem {
  id?: string | null
  orgId?: string | null
  merchantId?: string | null
  pointBalance?: number | null
  pointBalanceDecimal?: number | null
  status?: string | null
  createdDate?: string | null
  name?: string | null
  tags?: string | null
  description?: string | null
}

export interface PointTxItem {
  id?: string | null
  walletId?: string | null
  orgId?: string | null
  merchantId?: string | null
  createdDate?: string | null
  tags?: string | null
  tags2?: string | null
  description?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  txType?: number | null
  previousBalance?: number | null
  previousBalanceDecimal?: number | null
  currentBalance?: number | null
  currentBalanceDecimal?: number | null
}

export interface AddPointPayload {
  Tags?: string
  Description?: string
  TxAmount?: number
  TxAmountDecimal?: number
}

export interface GetPointTxsPayload {
  Offset?: number
  Limit?: number
}

export interface SubmitLinePaymentTxPayload {
  PaymentAmount: number
  RemainAmount?: number
  TxType?: string
  SourceBankCode?: string
  SourceBankAccountNo?: string
  DestinationBankCode?: string
  DestinationAccountNo?: string
}

// ─── Common ──────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface CountResponse {
  count: number
}

export interface MerchantSummaryItem {
  merchantCode?: string | null
  merchantStatus?: string | null
  merchantCount?: number | null
  txAmount?: number | null
  feeAmount?: number | null
  balanceAmount?: number | null
}

export interface MerchantSummaryResponse {
  merchantCount?: number | null
  merchantCountByStatus?: MerchantSummaryItem[] | null
  merchantsBalances?: MerchantSummaryItem[] | null
  merchantsPayInSummary?: MerchantSummaryItem[] | null
  merchantsPayOutSummary?: MerchantSummaryItem[] | null
  merchantsWithdrawalSummary?: MerchantSummaryItem[] | null
}

export interface DailyRevenueItem {
  date?: string | null
  payInFee?: number | null
  payOutFee?: number | null
  withdrawalFee?: number | null
}

export interface DailyMerchantRevenueItem {
  date?: string | null
  merchantCode?: string | null
  payInAmount?: number | null
  payOutAmount?: number | null
  payInFee?: number | null
  payOutFee?: number | null
  withdrawalAmount?: number | null
  withdrawalFee?: number | null
}

export interface RevenueSummaryResponse {
  totalPayInAmount?: number | null
  totalPayOutAmount?: number | null
  totalPayInFee?: number | null
  totalPayOutFee?: number | null
  totalPayInCount?: number | null
  totalPayOutCount?: number | null
  totalWithdrawalAmount?: number | null
  totalWithdrawalFee?: number | null
  totalWithdrawalCount?: number | null
  payInByMerchant?: MerchantSummaryItem[] | null
  payOutByMerchant?: MerchantSummaryItem[] | null
  withdrawalByMerchant?: MerchantSummaryItem[] | null
  dailyRevenue?: DailyRevenueItem[] | null
  dailyMerchantRevenue?: DailyMerchantRevenueItem[] | null
}

// ─── Bank Summary ────────────────────────────────────────────────────────────

export interface DailyBankSummaryItem {
  date?: string | null
  bankCode?: string | null
  accountNumber?: string | null
  accountName?: string | null
  merchantCode?: string | null
  payInAmount?: number | null
  payOutAmount?: number | null
  withdrawalAmount?: number | null
  payInCount?: number | null
  payOutCount?: number | null
  withdrawalCount?: number | null
}

export interface BankSummaryResponse {
  totalPayInAmount?: number | null
  totalPayOutAmount?: number | null
  totalWithdrawalAmount?: number | null
  totalPayInCount?: number | null
  totalPayOutCount?: number | null
  totalWithdrawalCount?: number | null
  dailyBankSummary?: DailyBankSummaryItem[] | null
}

// ─── Payer Summary ───────────────────────────────────────────────────────────

export interface PayerSummaryItem {
  payerName?: string | null
  merchantCode?: string | null
  transactionCount?: number | null
  totalAmount?: number | null
  firstSeenDate?: string | null
  lastSeenDate?: string | null
}

export interface PayerSummaryResponse {
  totalPayers?: number | null
  totalAmount?: number | null
  totalTransactionCount?: number | null
  payers?: PayerSummaryItem[] | null
}

// ─── Pay-In Slip (Payment Document) ─────────────────────────────────────────

export interface PayInSlipItem {
  id: string                           // primary key from API
  orgId?: string | null
  merchantId?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  paymentRequestId?: string | null
  description?: string | null
  currency?: string | null
  tags?: string | null
  status?: string | null              // Pending | Approved | Rejected
  direction?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  txAmountStr?: string | null
  fileDocumentId?: string | null
  uploadedFilePath?: string | null
  refId?: string | null
  payInBankAccountId?: string | null
  payInBankCode?: string | null
  payInBankAccountNo?: string | null
  payInBankAccountName?: string | null
  payInAccountType?: string | null      // "PromptPay" | "Native"
  payInPromptPayId?: string | null
  payOutBankAccountId?: string | null
  payOutBankCode?: string | null
  payOutBankAccountNo?: string | null
  payOutBankAccountName?: string | null
  fromBankCode?: string | null
  fromBankAccountNo?: string | null
  fromBankAccountName?: string | null
  payerName?: string | null
  rejectReason?: string | null
  paymentTransactionId?: string | null
  processingMessages?: string | null
  processingSteps?: string[] | null
  mimeType?: string | null
  documentType?: string | null
  previewUrl?: string | null
  imageBase64?: string | null
  isPeerToPeer?: boolean | null
  createdDate?: string | null
}

export interface PayInSlipDetail extends PayInSlipItem {}

export interface GetPayInDocumentsPayload {
  FullTextSearch?: string
  Status?: string
  FromDate?: string
  ToDate?: string
}

export interface AddPayInDocumentPayload {
  ImageBase64: string
  MimeType: string
  TxAmountDecimal: number
  PayInBankAccountId: string
  MerchantId: string
  RefId: string
}

export interface UpdatePayInDocumentPayload {
  TxAmountDecimal?: number
  PayInBankAccountId?: string
  RefId?: string
}

export interface ApprovePayInDocumentPayload {
  TxAmountDecimal: number
  TxAmount?: number
  Currency?: string
  RefId: string
  PayInBankAccountId: string
  MerchantId: string
}

export interface RejectPayInDocumentPayload {
  TxAmountDecimal: number
  TxAmount?: number
  Currency?: string
  RefId: string
  PayInBankAccountId: string
  MerchantId: string
  RejectReason: string
}

// ─── Pay-Out Requests ────────────────────────────────────────────────────────

export interface PayOutRequestItem {
  id: string
  createdDate?: string | null
  orgId?: string | null
  merchantId?: string | null
  merchantId2?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  description?: string | null
  currency?: string | null
  status?: string | null            // "Pending" | "Paid" | "Rejected"
  direction?: string | null
  generatedAmount?: number | null
  requestedAmount?: number | null
  tags?: string | null
  refId?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  rejectReason?: string | null
  rejectStatus?: string | null
  statusCode?: string | null
  paymentTxId?: string | null
  // Source (PayIn) bank account — API uses camelCase "payin" (lowercase)
  payinBankAccountId?: string | null
  payinBankCode?: string | null
  payinBankAccountNo?: string | null
  payinBankAccountName?: string | null
  payinAccountType?: string | null
  payinAccountLevel?: string | null
  payinPromptPayId?: string | null
  payInFeePct?: number | null
  selectedPayInBankAccountId?: string | null
  // Override fields — used when isPayInBankAccountOverride = true
  isPayInBankAccountOverride?: boolean | null
  payinBankCodeOverride?: string | null
  payinBankAccountNoOverride?: string | null
  payinBankAccountNameOverride?: string | null
  payinAccountTypeOverride?: string | null
  payinPromptPayIdOverride?: string | null
  // Destination (PayOut) bank account — API uses camelCase "payout" (lowercase)
  payoutBankAccountId?: string | null
  payoutBankCode?: string | null
  payoutBankAccountNo?: string | null
  payoutBankAccountName?: string | null
  payoutPromptPayId?: string | null
  payoutAccountType?: string | null
  payoutAccountLevel?: string | null
  payoutFeePct?: number | null
  payoutFeeDecimal?: number | null
  payOutTotalAmountDecimal?: number | null
  // P2P / partial payout fields
  isPartialyPayout?: boolean | null
  payoutFeePayer?: string | null
  totalPayOutPaidAmountDecimal?: number | null
  totalPayOutPendingPaidAmountDecimal?: number | null
  qrCodeP2P?: string | null
  payOutTotalAmountDecimalP2P?: number | null
  payOutSlipUploadCount?: number | null
  isQrAvailable?: boolean | null
  qrCodeImage?: string | null
  qrCode?: string | null
  noticeCount?: number | null
  payoutPartialCountP2P?: number | null
  payoutPartialCountLimitP2P?: number | null
  payoutIsWithdrawal?: boolean | null
  // Admin-only: IoC (Type=PayerName) matches for the PayOut destination account name
  payoutDestinationNameIocMatches?: IocMatchItem[] | null
}

export interface IocMatchItem {
  id?: string | null
  iocValue?: string | null
  reputation?: string | null
  noted?: string | null
}

export interface PartialPayoutItem {
  payinRequestId?: string | null
  txDate?: string | null
  expireDate?: string | null
  partialAmount?: number | null
  status?: string | null
}

export interface PayOutRequestDetail extends PayOutRequestItem {
  processingMessages?: string | null
  processingSteps?: string[] | null
  responseData?: string | null
  responseDataObj?: unknown | null
  merchantMinPayout?: number | null
  merchantMaxPayout?: number | null
  qrCode?: string | null
  qrCodeImage?: string | null
  partialPayouts?: PartialPayoutItem[] | null
  jobId?: string | null
}

export interface GetPayOutRequestsPayload {
  FullTextSearch?: string
  Status?: string
  FromDate?: string
  ToDate?: string
  Page?: number
  Limit?: number
  IsPeerToPeer?: boolean
}

export interface CreatePayOutRequestPayload {
  MerchantId: string
  RefId?: string
  RefId1?: string
  RefId2?: string
  RefId3?: string
  Description?: string
  Currency?: string
  RequestedAmount: number
  QrProvider?: string
  Tags?: string
  PayinBankAccountId: string
  PayoutFeePayer?: string
}

export interface UpdatePayOutRequestPayload {
  MerchantId?: string
  PayoutBankAccountId?: string
  Description?: string
  RefId?: string
}

export interface ApprovePayOutRequestPayload {
  PayoutBankAccountId?: string
}

export interface RejectPayOutRequestPayload {
  RejectReason: string
  StatusCode?: string
}

// ── Transfer Request ──────────────────────────────────────────────────────────
export interface TransferRequestItem {
  id: string
  createdDate?: string | null
  orgId?: string | null
  merchantId?: string | null
  merchantId2?: string | null
  merchantName?: string | null
  merchantCode?: string | null
  description?: string | null
  currency?: string | null
  status?: string | null
  generatedAmount?: number | null
  requestedAmount?: number | null
  tags?: string | null
  refId?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  rejectReason?: string | null
  paymentTxId?: string | null
  payinBankAccountId?: string | null
  payinBankCode?: string | null
  payinBankAccountNo?: string | null
  payinBankAccountName?: string | null
  payinAccountType?: string | null
  payinPromptPayId?: string | null
  payoutBankAccountId?: string | null
  payoutBankCode?: string | null
  payoutBankAccountNo?: string | null
  payoutBankAccountName?: string | null
  payoutAccountType?: string | null
  payoutPromptPayId?: string | null
  payoutFeeDecimal?: number | null
  payoutFeePct?: number | null
}

export interface TransferRequestDetail extends TransferRequestItem {
  processingMessages?: string | null
  processingSteps?: string[] | null
  responseData?: string | null
}

export interface GetTransferRequestsPayload {
  FullTextSearch?: string
  Status?: string
  FromDate?: string
  ToDate?: string
  Page?: number
  Limit?: number
}

export interface CreateTransferRequestPayload {
  RefId?: string
  RefId1?: string
  RefId2?: string
  RefId3?: string
  Description?: string
  Currency?: string
  RequestedAmount: number
  Tags?: string
  QrProvider?: string
  MerchantId?: string
  PayinBankAccountId: string
  PayoutBankAccountId: string
}

export interface UpdateTransferRequestPayload {
  PayoutBankAccountId?: string
  Description?: string
  RefId?: string
}

export type ApproveTransferRequestPayload = Record<string, unknown>

export interface RejectTransferRequestPayload {
  RejectReason: string
}

// ─── Agent ───────────────────────────────────────────────────────────────────

export interface AgentItem {
  agentId: string
  orgId?: string | null
  code?: string | null
  description?: string | null
  tags?: string | null
  agentStatus?: string | null
  agentType?: string | null
  createdDate?: string | null
  lastSeen?: string | null
  lastSeenDate?: string | null
  lastSeenErrorDate?: string | null
  bankAccountsSelectedObj?: BankAccountItem[] | null
  agentConfigObj?: { userName?: string | null; apiKey?: string | null; agentImageTag?: string | null } | null
}

export interface AgentEndpointItem {
  agentHeartbeatUrl?: string | null
  paymentTxNotiUrl?: string | null
}

export interface AgentApiKeyItem {
  keyId: string
  apiKey?: string | null
  keyName?: string | null
  keyDescription?: string | null
  keyStatus?: string | null
  rolesList?: string | null
  keyCreatedDate?: string | null
}

export interface GetAgentsPayload {
  FullTextSearch?: string
  Status?: string
  AgentType?: string
  Page?: number
  Limit?: number
}

export interface AddAgentPayload {
  Code: string
  Description?: string
  Tags?: string
  AgentType?: string
  BankAccountsSelectedObj?: BankAccountItem[]
  AgentConfigObj?: { UserName?: string; ApiKey?: string; AgentImageTag?: string }
}

export interface UpdateAgentPayload {
  Code?: string
  Description?: string
  Tags?: string
  BankAccountsSelectedObj?: BankAccountItem[]
  AgentConfigObj?: { UserName?: string; ApiKey?: string; AgentImageTag?: string }
}

export interface AgentEventItem {
  eventId?: string | null
  id?: string | null
  createdDate?: string | null
  eventType?: string | null
  channel?: string | null
  tags?: string | null
  status?: string | null
  statusDesc?: string | null
  errorCount?: number | null
  agentEvent?: Record<string, unknown> | null
  AgentEvent?: Record<string, unknown> | null
}

export interface GetAgentEventsPayload {
  Channel?: string
  EventType?: string
  Page?: number
  Limit?: number
  FullTextSearch?: string
  FromDate?: string
  ToDate?: string
}

// ─── Merchant Currency ──────────────────────────────────────────────────────

export type CurrencyCategory = 'FIAT' | 'CRYPTO'

export interface AvailableCurrencyItem {
  currencyCoode?: string | null
  currencyName?: string | null
  category?: string | null
  decimal?: number | null
  isNative?: boolean | null
  symbol?: string | null
}

export interface MerchantCurrencyItem {
  id?: string | null
  orgId?: string | null
  merchantId?: string | null
  currency?: string | null
  currencyName?: string | null
  currencyCategory?: string | null
  isDefaultCurrency?: boolean | null
  status?: string | null
  walletId?: string | null
  payinFeePct?: number | null
  payinMinAmount?: number | null
  payinMaxAmount?: number | null
  payinDiscardCent?: boolean | null
  payinIncludeGlobalBankAccount?: boolean | null
  payinWhitelistBankAccountNames?: string | null
  payinRandomDecimal?: boolean | null
  payinDailyTxAmountLimit?: number | null
  payinDailyTxCountLimit?: number | null
  payinExpireMinute?: number | null
  payoutFeePct?: number | null
  payoutMinAmount?: number | null
  payoutMaxAmount?: number | null
  createdDate?: string | null
}

export interface AddMerchantCurrencyPayload {
  MerchantId: string
  Currency: string
  PayinFeePct?: number | null
  PayinMinAmount?: number | null
  PayinMaxAmount?: number | null
  PayinDiscardCent?: boolean
  PayinIncludeGlobalBankAccount?: boolean
  PayinWhitelistBankAccountNames?: string
  PayinRandomDecimal?: boolean
  PayinDailyTxAmountLimit?: number | null
  PayinDailyTxCountLimit?: number | null
  PayinExpireMinute?: number | null
  PayoutFeePct?: number | null
  PayoutMinAmount?: number | null
  PayoutMaxAmount?: number | null
}

export type UpdateMerchantCurrencyPayload = Omit<AddMerchantCurrencyPayload, 'MerchantId' | 'Currency'>

export interface MerchantCurrencyResponse {
  status?: string | null
  Status?: string | null
  description?: string | null
  Description?: string | null
  merchantCurrency?: MerchantCurrencyItem | null
  MerchantCurrency?: MerchantCurrencyItem | null
}

// ─── Service Request (x089) ─────────────────────────────────────────────────

export interface ServiceRequestItem {
  id?: string | null
  orgId?: string | null
  serviceType?: string | null
  status?: string | null
  otp?: string | null
  expiredDate?: string | null
  lang?: string | null
  adminDomain?: string | null
  email?: string | null
  firstName?: string | null
  lastName?: string | null
  phone?: string | null
  bankCode?: string | null
  bankAccountNumber?: string | null
  bankAccountName?: string | null
  promptPayId?: string | null
  bookBankFileDocumentId?: string | null
  shopCode?: string | null
  username?: string | null
  rejectReason?: string | null
  createdDate?: string | null
  updatedDate?: string | null
  approvedDate?: string | null
}

export interface ServiceRequestResult {
  status?: string | null
  description?: string | null
  serviceRequest?: ServiceRequestItem | null
  registrationLink?: string | null
  bookBankImageBase64?: string | null
  bookBankMimeType?: string | null
}

export interface AccountDocItemRow {
  id?: string | null
  productType?: string | null
  productCode?: string | null
  productDesc?: string | null
  quantity?: number | null
  unitPrice?: number | null
  totalPrice?: number | null
  netAmount?: number | null
}

export interface PurchaseCashItem {
  id?: string | null
  orgId?: string | null
  code?: string | null
  documentNo?: string | null
  description?: string | null
  entityId?: string | null
  tags?: string | null
  documentType?: string | null
  documentSubType?: string | null
  productType?: string | null
  documentDate?: string | null
  totalPrice?: number | null
  netAmount?: number | null
  grandTotal?: number | null
  status?: string | null
  rejectReason?: string | null
  documentParams?: string | null
  createdDate?: string | null
  updatedDate?: string | null
  approvedDate?: string | null
  statusDate?: string | null
  items?: AccountDocItemRow[] | null
}

export interface PurchaseCashResult {
  status?: string | null
  description?: string | null
  accountDoc?: PurchaseCashItem | null
}
