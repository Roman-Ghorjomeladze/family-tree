import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Subscription, SubscriptionPlan } from './subscription.entity';
import { SubscriptionStatus } from '../../common/constants';

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    private readonly configService: ConfigService,
  ) {}

  async getOrCreateSubscription(userId: string): Promise<Subscription> {
    let sub = await this.subscriptionRepository.findOne({
      where: { userId },
    });

    if (!sub) {
      sub = await this.subscriptionRepository.save({
        userId,
        plan: SubscriptionPlan.FREE,
        status: SubscriptionStatus.ACTIVE,
      });
    }

    return sub;
  }

  async getUserSubscription(userId: string): Promise<Subscription> {
    return this.getOrCreateSubscription(userId);
  }

  async isPremium(userId: string): Promise<boolean> {
    const sub = await this.getOrCreateSubscription(userId);
    return (
      sub.plan !== SubscriptionPlan.FREE &&
      sub.status === SubscriptionStatus.ACTIVE
    );
  }

  // ========================
  // Paddle Webhook Handlers
  // ========================

  async handleSubscriptionCreated(data: any): Promise<void> {
    const customerId = data.customer_id;
    const subscriptionId = data.id;
    const priceId = data.items?.[0]?.price?.id;

    const plan = this.mapPriceIdToPlan(priceId);
    const userId = data.custom_data?.user_id;

    if (!userId) {
      this.logger.warn('No user_id in subscription custom_data');
      return;
    }

    const sub = await this.getOrCreateSubscription(userId);
    sub.paddleSubscriptionId = subscriptionId;
    sub.paddleCustomerId = customerId;
    sub.paddlePriceId = priceId;
    sub.plan = plan;
    sub.status = SubscriptionStatus.ACTIVE;
    sub.currentPeriodStart = data.current_billing_period?.starts_at
      ? new Date(data.current_billing_period.starts_at)
      : undefined;
    sub.currentPeriodEnd = data.current_billing_period?.ends_at
      ? new Date(data.current_billing_period.ends_at)
      : undefined;

    await this.subscriptionRepository.save(sub);
    this.logger.log(`Subscription created for user ${userId}: ${plan}`);
  }

  async handleSubscriptionUpdated(data: any): Promise<void> {
    const sub = await this.subscriptionRepository.findOne({
      where: { paddleSubscriptionId: data.id },
    });

    if (!sub) {
      this.logger.warn(`Subscription not found: ${data.id}`);
      return;
    }

    const priceId = data.items?.[0]?.price?.id;
    if (priceId) {
      sub.paddlePriceId = priceId;
      sub.plan = this.mapPriceIdToPlan(priceId);
    }

    sub.status = this.mapPaddleStatus(data.status);
    sub.currentPeriodStart = data.current_billing_period?.starts_at
      ? new Date(data.current_billing_period.starts_at)
      : sub.currentPeriodStart;
    sub.currentPeriodEnd = data.current_billing_period?.ends_at
      ? new Date(data.current_billing_period.ends_at)
      : sub.currentPeriodEnd;

    await this.subscriptionRepository.save(sub);
    this.logger.log(`Subscription updated: ${sub.id} -> ${sub.status}`);
  }

  async handleSubscriptionCancelled(data: any): Promise<void> {
    const sub = await this.subscriptionRepository.findOne({
      where: { paddleSubscriptionId: data.id },
    });

    if (!sub) return;

    sub.status = SubscriptionStatus.CANCELLED;
    sub.cancelledAt = new Date();
    await this.subscriptionRepository.save(sub);
    this.logger.log(`Subscription cancelled: ${sub.id}`);
  }

  // ========================
  // Plan Limits
  // ========================

  getPlanLimits(plan: SubscriptionPlan) {
    const limits = {
      [SubscriptionPlan.FREE]: {
        maxTrees: 2,
        maxPersonsPerTree: 50,
        maxStorageMb: 100,
        canExportGedcom: false,
        canCreateBlogPosts: true,
        maxBlogPosts: 5,
      },
      [SubscriptionPlan.PREMIUM]: {
        maxTrees: 10,
        maxPersonsPerTree: 500,
        maxStorageMb: 2048,
        canExportGedcom: true,
        canCreateBlogPosts: true,
        maxBlogPosts: -1, // unlimited
      },
      [SubscriptionPlan.FAMILY]: {
        maxTrees: -1, // unlimited
        maxPersonsPerTree: -1,
        maxStorageMb: 10240,
        canExportGedcom: true,
        canCreateBlogPosts: true,
        maxBlogPosts: -1,
      },
    };

    return limits[plan] || limits[SubscriptionPlan.FREE];
  }

  // ========================
  // Helpers
  // ========================

  private mapPriceIdToPlan(priceId: string): SubscriptionPlan {
    const premiumPriceId = this.configService.get<string>('paddle.premiumPriceId');
    const familyPriceId = this.configService.get<string>('paddle.familyPriceId');

    if (priceId === premiumPriceId) return SubscriptionPlan.PREMIUM;
    if (priceId === familyPriceId) return SubscriptionPlan.FAMILY;
    return SubscriptionPlan.PREMIUM; // default paid plan
  }

  private mapPaddleStatus(paddleStatus: string): SubscriptionStatus {
    const map: Record<string, SubscriptionStatus> = {
      active: SubscriptionStatus.ACTIVE,
      past_due: SubscriptionStatus.PAST_DUE,
      canceled: SubscriptionStatus.CANCELLED,
      paused: SubscriptionStatus.PAUSED,
      trialing: SubscriptionStatus.TRIALING,
    };
    return map[paddleStatus] || SubscriptionStatus.ACTIVE;
  }
}
