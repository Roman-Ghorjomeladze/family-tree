import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  RawBodyRequest,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { SubscriptionsService } from './subscriptions.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { User } from '../users/user.entity';
import * as crypto from 'crypto';

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  private readonly logger = new Logger(SubscriptionsController.name);

  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly configService: ConfigService,
  ) {}

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user subscription' })
  async getMySubscription(@CurrentUser() user: User) {
    const sub = await this.subscriptionsService.getUserSubscription(user.id);
    const limits = this.subscriptionsService.getPlanLimits(sub.plan);
    return { subscription: sub, limits };
  }

  @Get('plans')
  @Public()
  @ApiOperation({ summary: 'Get available subscription plans' })
  getPlans() {
    return {
      plans: [
        {
          id: 'free',
          name: 'Free',
          price: 0,
          features: ['2 family trees', 'Up to 50 persons per tree', '100MB storage'],
        },
        {
          id: 'premium',
          name: 'Premium',
          price: 9.99,
          currency: 'USD',
          interval: 'month',
          features: [
            '10 family trees',
            'Up to 500 persons per tree',
            '2GB storage',
            'GEDCOM export',
            'Unlimited blog posts',
          ],
        },
        {
          id: 'family',
          name: 'Family',
          price: 19.99,
          currency: 'USD',
          interval: 'month',
          features: [
            'Unlimited family trees',
            'Unlimited persons',
            '10GB storage',
            'GEDCOM export',
            'Priority support',
          ],
        },
      ],
    };
  }

  @Post('webhook')
  @Public()
  @ApiOperation({ summary: 'Paddle webhook endpoint' })
  async handleWebhook(
    @Body() body: any,
    @Headers('paddle-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    // Verify webhook signature
    const webhookSecret = this.configService.get<string>('paddle.webhookSecret');
    if (webhookSecret && signature) {
      const isValid = this.verifyPaddleSignature(
        req.rawBody?.toString() || JSON.stringify(body),
        signature,
        webhookSecret,
      );
      if (!isValid) {
        this.logger.warn('Invalid Paddle webhook signature');
        return { received: false };
      }
    }

    const eventType = body.event_type;
    const data = body.data;

    this.logger.log(`Paddle webhook: ${eventType}`);

    switch (eventType) {
      case 'subscription.created':
        await this.subscriptionsService.handleSubscriptionCreated(data);
        break;
      case 'subscription.updated':
        await this.subscriptionsService.handleSubscriptionUpdated(data);
        break;
      case 'subscription.canceled':
        await this.subscriptionsService.handleSubscriptionCancelled(data);
        break;
      default:
        this.logger.log(`Unhandled webhook event: ${eventType}`);
    }

    return { received: true };
  }

  private verifyPaddleSignature(
    payload: string,
    signature: string,
    secret: string,
  ): boolean {
    try {
      const parts = signature.split(';');
      const tsStr = parts.find((p) => p.startsWith('ts='));
      const h1Str = parts.find((p) => p.startsWith('h1='));

      if (!tsStr || !h1Str) return false;

      const ts = tsStr.replace('ts=', '');
      const h1 = h1Str.replace('h1=', '');

      const signedPayload = `${ts}:${payload}`;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(signedPayload)
        .digest('hex');

      return crypto.timingSafeEqual(
        Buffer.from(h1),
        Buffer.from(expectedSignature),
      );
    } catch {
      return false;
    }
  }
}
