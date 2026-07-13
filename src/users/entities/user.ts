import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  phone: string;

  @Column()
  password: string;

  
  @Column({
  type: 'text',
  nullable: true,
})
refreshToken: string | null;
  
  @Column({
    default: 'user',
  })
  role: string;
}