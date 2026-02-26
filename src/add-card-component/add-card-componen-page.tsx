import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { productSchema } from "./add-card-component-validation";
import { toast } from "sonner";
import { MapWithAddress } from "@/components/MapForAdres";

type ProductFormData = z.infer<typeof productSchema>;

function CardComponent() {
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false); 

    const form = useForm<ProductFormData>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: "",
            type: "product",
            description_short: "",
            description_long: "",
            code: "",
            unit: 116,
            category: 2477,
            cashback_type: "lcard_cashback",
            seo_title: "",
            seo_description: "",
            seo_keywords: [],
            global_category_id: 127,
            marketplace_price: 0,
            chatting_percent: 4,
            address: "",
            latitude: 0,
            longitude: 0,
        }
    });

    const onSubmit = async (data: ProductFormData) => {
        setIsSubmitting(true);
        try {
            const response = await fetch('https://app.tablecrm.com/api/v1/nomenclature/?token=af1874616430e04cfd4bce30035789907e899fc7c3a1a4bb27254828ff304a77', {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify([data])
            });

            if (!response.ok) throw new Error('Ошибка при создании товара');

            toast.success('Товар успешно добавлен');
            form.reset(); 
            setIsVisible(false); 
        } catch (error) {
            toast.error('Не удалось добавить товар');
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section>
            {isVisible ? (
                <Card className="w-full max-w-4xl mx-auto">
                    <CardHeader className="add-card-menu">
                        <CardTitle>Добавление нового товара
                            <Button variant="ghost" onClick={() => setIsVisible(false)} size="sm">✕</Button>
                        </CardTitle>
                        
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> {/* Исправил mb на md и gap:4 на gap-4 */}
                                    <FormField 
                                        control={form.control} 
                                        name="name"
                                        render={({ field }: {field: any}) => (
                                            <FormItem>
                                                <FormLabel>Название товара *</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Введите название товара" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="code"
                                        render={({ field}:{field:any}) => (
                                        <FormItem>
                                            <FormLabel>Артикул товара *</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Например ART-123" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control} 
                                    name="description_short"
                                    render={({ field }: {field: any}) => (
                                        <FormItem>
                                            <FormLabel>Краткое описание товара *</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="Краткое описание товара" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="description_long"
                                    render={({ field }: {field: any}) => (
                                        <FormItem>
                                            <FormLabel>Полное описание товара</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="Полное описание товара" {...field} />
                                            </FormControl>
                                            <FormMessage/>
                                        </FormItem>
                                    )}
                                />
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <FormField 
                                        control={form.control}
                                        name="marketplace_price"
                                        render={({ field }: {field: any}) => (
                                            <FormItem>
                                                <FormLabel>Цена *</FormLabel>
                                                <FormControl>
                                                    <Input 
                                                        type="number"
                                                        placeholder="500"
                                                        onChange={(e) => field.onChange(Number(e.target.value))} // Исправил targer на target
                                                        value={field.value}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="cashback_type"
                                        render={({ field }: {field: any}) => (
                                            <FormItem>
                                                <FormLabel>Тип кэшбэка</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Выберите тип"/>
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="lcard_cashback">LCard Cashback</SelectItem>
                                                        <SelectItem value="fixed">Фиксированный</SelectItem>
                                                        <SelectItem value="percent">Процентный</SelectItem> 
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="chatting_percent"
                                        render={({ field }: {field: any}) => (
                                            <FormItem>
                                                <FormLabel>Процент чата</FormLabel>
                                                <FormControl>
                                                    <Input 
                                                        type="number" 
                                                        step="0.1"
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                        value={field.value}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="category"
                                        render={({ field }: {field: any}) => (
                                            <FormItem>
                                                <FormLabel>Категория ID</FormLabel>
                                                <FormControl>
                                                    <Input 
                                                        type="number"
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                        value={field.value}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="global_category_id"
                                        render={({ field }: {field: any}) => (
                                            <FormItem>
                                                <FormLabel>Глобальная категория ID</FormLabel>
                                                <FormControl>
                                                    <Input 
                                                        type="number"
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                        value={field.value}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="unit"
                                        render={({ field }: {field: any}) => (
                                            <FormItem>
                                                <FormLabel>Единица измерения ID</FormLabel>
                                                <FormControl>
                                                    <Input 
                                                        type="number"
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                        value={field.value}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Адрес *</FormLabel>
                                            <FormControl>
                                                <Input 
                                                    placeholder="Начните вводить адрес или выберите на карте" 
                                                    {...field} 
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <MapWithAddress
                                    address={form.watch("address")}
                                    latitude={form.watch("latitude")}
                                    longitude={form.watch("longitude")}
                                    onAddressChange={(address) => form.setValue("address", address, { shouldValidate: true })}
                                    onCoordinatesChange={(lat, lng) => {
                                        form.setValue("latitude", lat, { shouldValidate: true });
                                        form.setValue("longitude", lng, { shouldValidate: true });
                                    }}
                                />

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">SEO настройки</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <FormField
                                            control={form.control}
                                            name="seo_title"
                                            render={({ field }: {field: any}) => (
                                                <FormItem>
                                                    <FormLabel>SEO заголовок</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="seo_description"
                                            render={({ field }: {field: any}) => (
                                                <FormItem>
                                                    <FormLabel>SEO описание</FormLabel>
                                                    <FormControl>
                                                        <Textarea {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </CardContent>
                                </Card>

                                <Button type="submit" disabled={isSubmitting} className="w-full">
                                    {isSubmitting ? "Добавление..." : "Добавить товар"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            ) : (
                <div className="text-center">
                    <Button onClick={() => setIsVisible(true)}>
                        Добавить товар
                    </Button>
                </div>
            )}
        </section>
    );
}

export default CardComponent;