# Tenda POS Code Patterns

## Backend Patterns

### Service Pattern
```typescript
@Injectable()
export class ExampleService {
  constructor(
    private prisma: PrismaService,
    private logger: LoggerService,
  ) {}

  async create(data: CreateDto): Promise<Entity> {
    try {
      const result = await this.prisma.entity.create({
        data: {
          ...data,
          version: 1,
        },
      });
      
      this.logger.audit('CREATE', 'Entity', result.id);
      return result;
    } catch (error) {
      this.logger.error('Failed to create entity', error);
      throw error;
    }
  }
}
```

### Controller Pattern
```typescript
@Controller('example')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ExampleController {
  constructor(private service: ExampleService) {}

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create entity' })
  async create(@Body() dto: CreateDto): Promise<ApiResponse<Entity>> {
    const entity = await this.service.create(dto);
    return {
      success: true,
      data: entity,
    };
  }
}
```

### Validation Pattern
```typescript
export class CreateDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @ValidateNested()
  address?: AddressDto;
}
```

## Frontend Patterns

### Store Pattern (Pinia)
```typescript
export const useExampleStore = defineStore('example', () => {
  const items = ref<Entity[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchItems = async () => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await api.get('/example');
      items.value = response.data.data;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  return { items, loading, error, fetchItems };
});
```

### Component Pattern
```vue
<template>
  <div class="component">
    <div v-if="loading" class="spinner" />
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  loading?: boolean;
  error?: string | null;
}

withDefaults(defineProps<Props>(), {
  loading: false,
  error: null,
});
</script>
```

### API Service Pattern
```typescript
class ExampleService {
  private api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
  });

  async getAll(): Promise<Entity[]> {
    const response = await this.api.get<ApiResponse<Entity[]>>('/example');
    return response.data.data;
  }

  async create(data: CreateDto): Promise<Entity> {
    const response = await this.api.post<ApiResponse<Entity>>('/example', data);
    return response.data.data;
  }
}
```

## Database Patterns

### Soft Delete Pattern
```prisma
model Example {
  id        String   @id @default(uuid())
  deletedAt DateTime?
  
  @@map("examples")
}
```

### Audit Trail Pattern
```prisma
model Example {
  id        String   @id @default(uuid())
  version   Int      @default(1)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  updatedBy String?
}
```

### Optimistic Locking Pattern
```typescript
async update(id: string, data: UpdateDto, version: number) {
  return this.prisma.example.update({
    where: {
      id_version: { id, version },
    },
    data: {
      ...data,
      version: { increment: 1 },
    },
  });
}
```

## Security Patterns

### Password Hashing
```typescript
async hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

async verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### JWT Token Pattern
```typescript
const payload = {
  sub: user.id,
  email: user.email,
  role: user.role,
  type: 'access',
};

const token = this.jwtService.sign(payload, {
  expiresIn: '15m',
});
```

### Input Sanitization
```typescript
import DOMPurify from 'isomorphic-dompurify';

function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html);
}
```

## Error Handling Patterns

### Global Error Filter
```typescript
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : 500;
      
    response.status(status).json({
      success: false,
      error: {
        message: exception.message,
        code: exception.constructor.name,
      },
    });
  }
}
```

### Frontend Error Boundary
```vue
<template>
  <div v-if="error" class="error-boundary">
    <h2>Something went wrong</h2>
    <button @click="retry">Retry</button>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
const error = ref<Error | null>(null);

const handleError = (err: Error) => {
  error.value = err;
};

const retry = () => {
  error.value = null;
};
</script>
```

## Testing Patterns

### Unit Test Pattern
```typescript
describe('ExampleService', () => {
  let service: ExampleService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ExampleService, PrismaService],
    }).compile();

    service = module.get<ExampleService>(ExampleService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should create entity', async () => {
    const data = { name: 'Test' };
    const result = await service.create(data);
    
    expect(result).toBeDefined();
    expect(result.name).toBe(data.name);
  });
});
```

### E2E Test Pattern
```typescript
test('user can create order', async ({ page }) => {
  await page.goto('/orders');
  await page.click('[data-testid="new-order"]');
  await page.fill('[data-testid="product-search"]', 'Product 1');
  await page.click('[data-testid="add-to-cart"]');
  await page.click('[data-testid="complete-order"]');
  
  await expect(page.locator('[data-testid="success"]')).toBeVisible();
});
```

## Naming Conventions

### Files
- Services: `*.service.ts`
- Controllers: `*.controller.ts`
- Components: `PascalCase.vue`
- Stores: `use*.ts`
- Types: `*.types.ts`

### Database
- Tables: `PascalCase` (plural)
- Columns: `camelCase`
- Relations: `camelCase`
- Enums: `PascalCase`

### API
- Endpoints: `kebab-case`
- DTOs: `PascalCase` with suffix `Dto`
- Queries: `camelCase`
- Headers: `kebab-case`
