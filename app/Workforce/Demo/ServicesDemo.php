<?php

namespace App\Workforce\Demo;

/**
 * Mock data for the personal-services module: a Nairobi salon with a service
 * catalogue, commission rules and today's sales. The same engine covers any
 * per-job pay (car wash, trainers, repair technicians, agents).
 */
class ServicesDemo
{
    /** The stylist shown when "viewing as" Employee. */
    public const SELF_STAFF_ID = 2;

    /**
     * @return array<string, mixed>
     */
    public function all(): array
    {
        return [
            'business' => 'Glow Beauty Studio · Kilimani',
            'staff' => [
                ['id' => 1, 'name' => 'Amina Wanjiku', 'level' => 'Master', 'pay' => 'commission', 'monthToDate' => 61200],
                ['id' => 2, 'name' => 'Faith Akinyi', 'level' => 'Senior', 'pay' => 'commission', 'monthToDate' => 48300],
                ['id' => 3, 'name' => 'Brian Kiprono', 'level' => 'Senior', 'pay' => 'commission', 'monthToDate' => 39900],
                ['id' => 4, 'name' => 'Mercy Atieno', 'level' => 'Junior', 'pay' => 'commission', 'monthToDate' => 22100],
                ['id' => 5, 'name' => 'Joy Muthoni', 'level' => 'Assistant', 'pay' => 'base', 'monthToDate' => 0],
                ['id' => 6, 'name' => 'Kevin Omondi', 'level' => 'Senior', 'pay' => 'chair', 'monthToDate' => 35400],
            ],
            'catalogue' => [
                ['id' => 1, 'name' => 'Haircut', 'category' => 'Barbering', 'price' => 500, 'minutes' => 30, 'productCost' => 0],
                ['id' => 2, 'name' => 'Beard trim', 'category' => 'Barbering', 'price' => 300, 'minutes' => 15, 'productCost' => 0],
                ['id' => 3, 'name' => 'Box braids', 'category' => 'Braiding', 'price' => 3500, 'minutes' => 240, 'productCost' => 800],
                ['id' => 4, 'name' => 'Cornrows', 'category' => 'Braiding', 'price' => 1500, 'minutes' => 90, 'productCost' => 200],
                ['id' => 5, 'name' => 'Dreadlocks retouch', 'category' => 'Locks', 'price' => 2000, 'minutes' => 120, 'productCost' => 150],
                ['id' => 6, 'name' => 'Wash and blow-dry', 'category' => 'Hair care', 'price' => 800, 'minutes' => 45, 'productCost' => 100],
                ['id' => 7, 'name' => 'Manicure', 'category' => 'Nails', 'price' => 1000, 'minutes' => 45, 'productCost' => 120],
                ['id' => 8, 'name' => 'Pedicure', 'category' => 'Nails', 'price' => 1500, 'minutes' => 60, 'productCost' => 150],
                ['id' => 9, 'name' => 'Facial', 'category' => 'Skin', 'price' => 2500, 'minutes' => 60, 'productCost' => 400],
            ],
            'rules' => [
                ['id' => 1, 'appliesTo' => 'Braiding', 'type' => 'percent', 'rate' => 40, 'summary' => '40% of price'],
                ['id' => 2, 'appliesTo' => 'Locks', 'type' => 'percent', 'rate' => 40, 'summary' => '40% of price'],
                ['id' => 3, 'appliesTo' => 'Barbering', 'type' => 'flat', 'rate' => 100, 'summary' => 'KES 100 per service'],
                ['id' => 4, 'appliesTo' => 'Hair care', 'type' => 'percent', 'rate' => 30, 'summary' => '30% of price'],
                ['id' => 5, 'appliesTo' => 'Nails', 'type' => 'net', 'rate' => 40, 'summary' => '40% of price less product cost'],
                ['id' => 6, 'appliesTo' => 'Skin', 'type' => 'net', 'rate' => 40, 'summary' => '40% of price less product cost'],
            ],
            'settings' => [
                'tier' => ['target' => 50000, 'bonusRate' => 10],
                'productRate' => 10,
                'rebookBonus' => 50,
                'dailyMinimum' => 800,
                'chairRent' => 3000,
                'assistantShare' => 30,
            ],
            'sales' => [
                ['id' => 101, 'time' => '09:10', 'customer' => 'Walk-in', 'lines' => [['serviceId' => 1, 'staffId' => 3, 'assistantId' => null], ['serviceId' => 2, 'staffId' => 3, 'assistantId' => null]], 'discount' => 0, 'tip' => 100, 'products' => 0, 'payment' => 'M-Pesa', 'rebooked' => false, 'status' => 'paid'],
                ['id' => 102, 'time' => '09:30', 'customer' => 'Wairimu N.', 'lines' => [['serviceId' => 3, 'staffId' => 1, 'assistantId' => 5]], 'discount' => 0, 'tip' => 300, 'products' => 1200, 'payment' => 'M-Pesa', 'rebooked' => true, 'status' => 'paid'],
                ['id' => 103, 'time' => '10:05', 'customer' => 'Achieng O.', 'lines' => [['serviceId' => 7, 'staffId' => 4, 'assistantId' => null], ['serviceId' => 8, 'staffId' => 4, 'assistantId' => null]], 'discount' => 200, 'tip' => 0, 'products' => 0, 'payment' => 'Cash', 'rebooked' => false, 'status' => 'paid'],
                ['id' => 104, 'time' => '10:40', 'customer' => 'Walk-in', 'lines' => [['serviceId' => 1, 'staffId' => 6, 'assistantId' => null]], 'discount' => 0, 'tip' => 50, 'products' => 0, 'payment' => 'Cash', 'rebooked' => false, 'status' => 'paid'],
                ['id' => 105, 'time' => '11:15', 'customer' => 'Njeri K.', 'lines' => [['serviceId' => 5, 'staffId' => 2, 'assistantId' => null]], 'discount' => 0, 'tip' => 200, 'products' => 650, 'payment' => 'Card', 'rebooked' => true, 'status' => 'paid'],
                ['id' => 106, 'time' => '11:50', 'customer' => 'Walk-in', 'lines' => [['serviceId' => 6, 'staffId' => 2, 'assistantId' => 5]], 'discount' => 0, 'tip' => 0, 'products' => 0, 'payment' => 'M-Pesa', 'rebooked' => false, 'status' => 'voided'],
                ['id' => 107, 'time' => '12:20', 'customer' => 'Mumbi W.', 'lines' => [['serviceId' => 9, 'staffId' => 2, 'assistantId' => null]], 'discount' => 0, 'tip' => 250, 'products' => 0, 'payment' => 'M-Pesa', 'rebooked' => false, 'status' => 'paid'],
                ['id' => 108, 'time' => '13:05', 'customer' => 'Otieno J.', 'lines' => [['serviceId' => 4, 'staffId' => 1, 'assistantId' => null]], 'discount' => 100, 'tip' => 100, 'products' => 0, 'payment' => 'Cash', 'rebooked' => true, 'status' => 'paid'],
            ],
            'cashReceived' => ['Cash' => 4150, 'M-Pesa' => 8650, 'Card' => 2850],
        ];
    }
}
